package org.koinonia.ebd.internal.app;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.ebd.internal.domain.ChamadaEbd;
import org.koinonia.ebd.internal.domain.ChamadaEbdRepository;
import org.koinonia.ebd.internal.domain.ChamadaRegistro;
import org.koinonia.ebd.internal.domain.ChamadaRegistroRepository;
import org.koinonia.ebd.internal.domain.PedidoRevista;
import org.koinonia.ebd.internal.domain.PedidoRevistaItem;
import org.koinonia.ebd.internal.domain.PedidoRevistaItemRepository;
import org.koinonia.ebd.internal.domain.PedidoRevistaRepository;
import org.koinonia.ebd.internal.domain.RecessoEbd;
import org.koinonia.ebd.internal.domain.RecessoEbdRepository;
import org.koinonia.grupos.api.GruposOperacoes;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nomeacoes.api.NomeacoesOperacoes;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.Auditoria.ResultadoAuditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Casos de uso da EBD. Regras centrais:
 *
 * - chamada é dominical e não existe em recesso; correção é edição, nunca duplicata;
 * - professor registra a chamada da própria sala; superintendência e secretaria
 *   cobrem qualquer sala da igreja;
 * - visitante avulso é presença sem cadastro — não entra no rol;
 * - faltas consecutivas são derivadas das chamadas, nunca armazenadas;
 * - pedido de revistas congela no envio — o snapshot é a peça junto à editora.
 */
@Service
@Transactional
public class EbdApplicationService {

    private final ChamadaEbdRepository chamadas;
    private final ChamadaRegistroRepository registros;
    private final RecessoEbdRepository recessos;
    private final PedidoRevistaRepository pedidos;
    private final PedidoRevistaItemRepository itens;
    private final GruposOperacoes grupos;
    private final NomeacoesOperacoes nomeacoes;
    private final PessoasOperacoes pessoas;
    private final EstruturaOperacoes estrutura;
    private final Autorizacao autorizacao;
    private final Auditoria auditoria;

    public EbdApplicationService(ChamadaEbdRepository chamadas, ChamadaRegistroRepository registros,
                                 RecessoEbdRepository recessos, PedidoRevistaRepository pedidos,
                                 PedidoRevistaItemRepository itens, GruposOperacoes grupos,
                                 NomeacoesOperacoes nomeacoes, PessoasOperacoes pessoas,
                                 EstruturaOperacoes estrutura, Autorizacao autorizacao, Auditoria auditoria) {
        this.chamadas = chamadas;
        this.registros = registros;
        this.recessos = recessos;
        this.pedidos = pedidos;
        this.itens = itens;
        this.grupos = grupos;
        this.nomeacoes = nomeacoes;
        this.pessoas = pessoas;
        this.estrutura = estrutura;
        this.autorizacao = autorizacao;
        this.auditoria = auditoria;
    }

    /** Gestão de EBD: secretaria/direção da igreja ou líder com superintendência/coordenação de ensino. */
    private void exigirGestaoEbd(UUID unidadeId) {
        var conta = autorizacao.contaAtual();
        if (conta.temQualquerConcessaoEm(unidadeId, Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO)) {
            return;
        }
        boolean superintendencia = conta.pessoaId() != null
                && conta.temConcessao(Papel.LIDER, unidadeId)
                && (nomeacoes.temNomeacaoVigente(conta.pessoaId(), unidadeId, "SUPERINTENDENTE_EBD", null)
                || nomeacoes.temNomeacaoVigente(conta.pessoaId(), unidadeId, "COORDENADOR_DEPARTAMENTO", "ENSINO"));
        if (!superintendencia) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO, "gestão de EBD exige superintendência ou secretaria");
        }
    }

    /** Alçada de chamada: gestão de EBD ou professor nomeado da própria sala. */
    private void exigirAlcadaChamada(GruposOperacoes.ColetivoInfo sala) {
        var conta = autorizacao.contaAtual();
        if (conta.temQualquerConcessaoEm(sala.unidadeId(), Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO)) {
            return;
        }
        boolean professorDaSala = conta.pessoaId() != null && nomeacoes.nomeacoesVigentesDoColetivo(sala.id()).stream()
                .anyMatch(n -> n.pessoaId().equals(conta.pessoaId()) && "PROFESSOR_EBD".equals(n.tipo()));
        boolean superintendencia = conta.pessoaId() != null
                && conta.temConcessao(Papel.LIDER, sala.unidadeId())
                && nomeacoes.temNomeacaoVigente(conta.pessoaId(), sala.unidadeId(), "SUPERINTENDENTE_EBD", null);
        if (!professorDaSala && !superintendencia) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO, "chamada exige professor da sala ou superintendência");
        }
    }

    private GruposOperacoes.ColetivoInfo exigirSala(UUID grupoId) {
        var sala = grupos.exigirColetivo(grupoId);
        if (!"SALA_EBD".equals(sala.tipo())) {
            throw ErroDominio.de(CodigoErro.COLETIVO_TIPO_INCOMPATIVEL, "tipo: " + sala.tipo())
                    .comDetalhe("tipo", sala.tipo());
        }

        return sala;
    }

    public record RegistroChamada(UUID pessoaId, String nomeVisitante, boolean presente) {
    }

    /**
     * Registra ou corrige a chamada do domingo — upsert: uma chamada por sala/data,
     * correção substitui os registros na mesma chamada. Recesso bloqueia antes.
     */
    public ChamadaEbd registrarChamada(UUID grupoId, LocalDate data, List<RegistroChamada> registrosChamada) {
        var sala = exigirSala(grupoId);
        exigirAlcadaChamada(sala);
        if (data == null) {
            throw ErroDominio.validacao("data", "data da chamada é obrigatória");
        }
        if (data.getDayOfWeek() != DayOfWeek.SUNDAY) {
            throw ErroDominio.validacao("data", "a chamada da EBD é dominical");
        }
        if (recessos.existsByUnidadeIdAndData(sala.unidadeId(), data)) {
            throw ErroDominio.de(CodigoErro.CHAMADA_EM_RECESSO)
                    .comDetalhe("data", data.toString());
        }
        var conta = autorizacao.contaAtual();
        var chamada = chamadas.findByGrupoIdAndData(grupoId, data)
                .orElseGet(() -> chamadas.save(new ChamadaEbd(
                        estrutura.consultarUnidade(sala.unidadeId()).organizacaoId(), sala.unidadeId(), grupoId, data,
                        conta.contaId())));
        // correção substitui os registros — a chamada é uma só, nunca duplicada
        registros.deleteByChamadaId(chamada.getId());
        if (registrosChamada != null) {
            for (var r : registrosChamada) {
                registros.save(new ChamadaRegistro(chamada.getId(), r.pessoaId(),
                        r.nomeVisitante() == null || r.nomeVisitante().isBlank() ? null : r.nomeVisitante().trim(),
                        r.presente()));
            }
        }
        chamada.tocar();
        chamadas.save(chamada);
        auditoria.registrar(conta.contaId(),
                new ContextoInstitucional(chamada.getOrganizacaoId(), sala.unidadeId(), null),
                "CHAMADA_REGISTRADA", "chamada_ebd", chamada.getId(), ResultadoAuditoria.SUCESSO);
        return chamada;
    }

    @Transactional(readOnly = true)
    public ChamadaLeitura chamadaDaSala(UUID grupoId, LocalDate data) {
        var sala = exigirSala(grupoId);
        pessoas.exigirVinculoOuConcessaoEm(sala.unidadeId());
        var chamada = chamadas.findByGrupoIdAndData(grupoId, data).orElse(null);
        if (chamada == null) {
            return new ChamadaLeitura(null, List.of(), recessos.existsByUnidadeIdAndData(sala.unidadeId(), data));
        }
        var itensChamada = registros.findByChamadaId(chamada.getId()).stream()
                .map(r -> new RegistroChamada(r.getPessoaId(), r.getNomeVisitante(), r.isPresente())).toList();
        return new ChamadaLeitura(chamada.getId(), itensChamada, false);
    }

    public record ChamadaLeitura(UUID chamadaId, List<RegistroChamada> registros, boolean recesso) {
    }

    public RecessoEbd registrarRecesso(UUID unidadeId, LocalDate data, String motivo) {
        exigirGestaoEbd(unidadeId);
        if (motivo == null || motivo.isBlank()) {
            throw ErroDominio.validacao("motivo", "motivo do recesso é obrigatório");
        }
        if (recessos.existsByUnidadeIdAndData(unidadeId, data)) {
            throw ErroDominio.de(CodigoErro.RECESSO_DUPLICADO);
        }
        var unidade = estrutura.consultarUnidade(unidadeId);
        var conta = autorizacao.contaAtual();
        var recesso = recessos.save(new RecessoEbd(unidade.organizacaoId(), unidadeId, data, motivo.trim(),
                conta.contaId()));
        auditoria.registrar(conta.contaId(), new ContextoInstitucional(unidade.organizacaoId(), unidadeId, null),
                "RECESSO_REGISTRADO", "recesso_ebd", recesso.getId(), ResultadoAuditoria.SUCESSO);
        return recesso;
    }

    public void removerRecesso(UUID recessoId) {
        var recesso = recessos.findById(recessoId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.RECESSO_NAO_ENCONTRADO));
        exigirGestaoEbd(recesso.getUnidadeId());
        recessos.delete(recesso);
    }

    @Transactional(readOnly = true)
    public List<RecessoEbd> recessosDaUnidade(UUID unidadeId) {
        pessoas.exigirVinculoOuConcessaoEm(unidadeId);
        return recessos.findByUnidadeIdOrderByData(unidadeId);
    }

    /**
     * Faltas consecutivas derivadas: para cada matriculado, conta os domingos com
     * chamada (sem recesso) desde a última presença. Nada é armazenado — a grade
     * de frequência é sempre leitura derivada das chamadas.
     */
    @Transactional(readOnly = true)
    public List<FaltaConsecutiva> faltasConsecutivas(UUID grupoId) {
        var sala = exigirSala(grupoId);
        exigirGestaoEbd(sala.unidadeId());
        var matriculados = grupos.participantesVigentes(grupoId);
        var chamadasDaSala = chamadas.findByGrupoIdOrderByDataDesc(grupoId);
        var registrosPorChamada = new LinkedHashMap<UUID, List<ChamadaRegistro>>();
        for (var r : registros.findByChamadaIdIn(chamadasDaSala.stream().map(ChamadaEbd::getId).toList())) {
            registrosPorChamada.computeIfAbsent(r.getChamadaId(), k -> new ArrayList<>()).add(r);
        }
        var resultado = new ArrayList<FaltaConsecutiva>();
        for (UUID pessoaId : matriculados) {
            int faltas = 0;
            for (var chamada : chamadasDaSala) {
                var regs = registrosPorChamada.getOrDefault(chamada.getId(), List.of());
                var registro = regs.stream().filter(r -> pessoaId.equals(r.getPessoaId())).findFirst();
                boolean presente = registro.map(ChamadaRegistro::isPresente).orElse(false);
                if (presente) {
                    break;
                }
                faltas++;
            }
            resultado.add(new FaltaConsecutiva(pessoaId, faltas));
        }
        resultado.sort(Comparator.comparingInt(FaltaConsecutiva::faltasConsecutivas).reversed());
        return resultado;
    }

    public record FaltaConsecutiva(UUID pessoaId, int faltasConsecutivas) {
    }

    /** Pedido do trimestre: nasce preguiçoso na primeira consulta/ajuste. */
    public PedidoRevista pedidoDoTrimestre(UUID unidadeId, int ano, int trimestre) {
        exigirGestaoEbd(unidadeId);
        return pedidos.findByUnidadeIdAndAnoAndTrimestre(unidadeId, ano, trimestre)
                .orElseGet(() -> pedidos.save(new PedidoRevista(
                        estrutura.consultarUnidade(unidadeId).organizacaoId(), unidadeId, ano, trimestre)));
    }

    /** Itens do pedido com quantidade sugerida pela matrícula atual da sala. */
    @Transactional(readOnly = true)
    public List<ItemPedidoLeitura> itensDoPedido(UUID unidadeId, int ano, int trimestre) {
        exigirGestaoEbd(unidadeId);
        var pedido = pedidos.findByUnidadeIdAndAnoAndTrimestre(unidadeId, ano, trimestre).orElse(null);
        var salas = grupos.coletivosDaUnidade(unidadeId, "SALA_EBD").stream().filter(s -> !s.encerrado()).toList();
        var itensPorSala = new java.util.HashMap<UUID, Integer>();
        if (pedido != null) {
            itens.findByPedidoId(pedido.getId()).forEach(i -> itensPorSala.put(i.getGrupoId(), i.getQuantidade()));
        }
        return salas.stream().map(sala -> {
            int sugerida = grupos.participantesVigentes(sala.id()).size();
            Integer definida = itensPorSala.get(sala.id());
            return new ItemPedidoLeitura(sala.id(), sala.nome(), sugerida, definida != null ? definida : sugerida,
                    definida != null);
        }).toList();
    }

    public record ItemPedidoLeitura(UUID grupoId, String nomeSala, int quantidadeSugerida, int quantidadeFinal,
                                    boolean ajustadaManualmente) {
    }

    /** Ajuste de item — só com pedido aberto; o envio congela. */
    public void ajustarItem(UUID unidadeId, int ano, int trimestre, UUID grupoId, int quantidade) {
        exigirGestaoEbd(unidadeId);
        if (quantidade < 0) {
            throw ErroDominio.validacao("quantidade", "quantidade não pode ser negativa");
        }
        var pedido = pedidoDoTrimestre(unidadeId, ano, trimestre);
        pedido.exigirAberto();
        exigirSala(grupoId);
        var conta = autorizacao.contaAtual();
        var item = itens.findByPedidoIdAndGrupoId(pedido.getId(), grupoId)
                .orElseGet(() -> new PedidoRevistaItem(pedido.getId(), grupoId, quantidade, conta.contaId()));
        item.ajustar(quantidade, conta.contaId());
        itens.save(item);
    }

    /** Envio: congela o snapshot — o que está nos itens é o pedido final à editora. */
    public PedidoRevista enviarPedido(UUID unidadeId, int ano, int trimestre) {
        exigirGestaoEbd(unidadeId);
        var pedido = pedidoDoTrimestre(unidadeId, ano, trimestre);
        pedido.exigirAberto();
        // materializa o snapshot: salas sem ajuste manual entram com a quantidade sugerida
        for (var itemLeitura : itensDoPedido(unidadeId, ano, trimestre)) {
            if (itens.findByPedidoIdAndGrupoId(pedido.getId(), itemLeitura.grupoId()).isEmpty()) {
                itens.save(new PedidoRevistaItem(pedido.getId(), itemLeitura.grupoId(), itemLeitura.quantidadeFinal(),
                        autorizacao.contaAtual().contaId()));
            }
        }
        pedido.enviar();
        pedidos.save(pedido);
        auditoria.registrar(autorizacao.contaAtual().contaId(),
                new ContextoInstitucional(pedido.getOrganizacaoId(), unidadeId, null),
                "PEDIDO_REVISTA_ENVIADO", "pedido_revista", pedido.getId(), ResultadoAuditoria.SUCESSO);
        return pedido;
    }
}
