package org.koinonia.nucleocomum.api.erros;

/**
 * Catálogo central e único de códigos de erro da API. Cada constante carrega
 * o status HTTP e a mensagem amigável PT-BR exibida ao usuário — impossível
 * criar código sem mensagem (enforced em tempo de compilação).
 *
 * Invariantes do motor de erros:
 * - o nome do enum É o código estável do contrato — nunca renomear sem versionar;
 * - a mensagem ao cliente vem SEMPRE daqui, nunca da mensagem técnica da exceção;
 * - copy nova de erro entra neste catálogo, não em strings soltas nos módulos;
 * - mensagens seguem o tom do produto: acolhedor, sem jargão técnico, orientando a ação.
 */
public enum CodigoErro {

    // Entrada e validação
    VALIDACAO(422, "Algumas informações precisam ser revistas. Verifique os campos destacados."),
    ENTRADA_INVALIDA(400, "Não foi possível entender os dados enviados. Verifique o formato e tente novamente."),
    METODO_NAO_SUPORTADO(405, "Esta operação não está disponível neste endereço."),
    FORMATO_NAO_SUPORTADO(415, "O formato dos dados enviados não é suportado."),

    // Autenticação
    NAO_AUTENTICADO(401, "Você precisa entrar na sua conta para continuar."),
    CREDENCIAL_INVALIDA(401, "Sua sessão não é mais válida. Entre na sua conta novamente."),
    // neutro de propósito: não revela se o CPF existe nem se o código é o erro — anti-enumeração
    ATIVACAO_INVALIDA(401, "CPF ou código de ativação não conferem. Verifique os dados informados."),

    // Autorização
    NAO_AUTORIZADO(403, "Você não tem permissão para realizar esta ação."),
    SEGUNDO_FATOR_EXIGIDO(403, "Esta ação exige a verificação em duas etapas ativa na sua sessão. "
            + "Conclua a verificação e tente novamente."),
    PAPEL_NAO_DELEGAVEL(403, "Você não tem delegação para conceder este papel neste escopo."),
    CONTA_INATIVA(403, "Sua conta não está ativa no momento. Procure a secretaria da sua Igreja."),
    CONTA_NAO_HABILITADA(403, "Esta identidade ainda não possui uma conta habilitada. "
            + "Procure a secretaria da sua Igreja para iniciar seu acesso."),

    // Recursos não encontrados
    NAO_ENCONTRADO(404, "Não encontramos o que você estava procurando."),
    PESSOA_NAO_ENCONTRADA(404, "Pessoa não encontrada. Verifique se o cadastro ainda existe."),
    UNIDADE_NAO_ENCONTRADA(404, "Unidade não encontrada. Verifique se ela ainda existe."),
    CONTA_NAO_ENCONTRADA(404, "Conta não encontrada. Verifique se ela ainda existe."),
    CONCESSAO_NAO_ENCONTRADA(404, "Concessão não encontrada. Verifique se ela ainda existe."),
    EVENTO_NAO_ENCONTRADO(404, "Evento não encontrado. Verifique se ele ainda existe."),
    AVISO_NAO_ENCONTRADO(404, "Aviso não encontrado. Verifique se ele ainda existe."),
    ESCALA_NAO_ENCONTRADA(404, "Escala não encontrada. Verifique se ela ainda existe."),
    ATRIBUICAO_NAO_ENCONTRADA(404, "Atribuição não encontrada. Verifique se ela ainda existe."),
    GRUPO_NAO_ENCONTRADO(404, "Grupo não encontrado. Verifique se ele ainda existe."),
    FAMILIA_NAO_ENCONTRADA(404, "Família não encontrada. Verifique se ela ainda existe."),
    VINCULO_NAO_ENCONTRADO(404, "Vínculo não encontrado. Verifique se ele ainda existe."),
    LOTE_NAO_ENCONTRADO(404, "Lote de importação não encontrado. Verifique se ele ainda existe."),
    FECHAMENTO_NAO_ENCONTRADO(404, "Não há fechamento neste mês para a unidade."),
    NOMEACAO_NAO_ENCONTRADA(404, "Nomeação não encontrada. Verifique se ela ainda existe."),
    CARGO_NAO_ENCONTRADO(404, "Registro de cargo não encontrado. Verifique se ele ainda existe."),
    SOLICITACAO_NAO_ENCONTRADA(404, "Solicitação não encontrada. Verifique se ela ainda existe."),
    DOCUMENTO_NAO_ENCONTRADO(404, "Documento não encontrado. Verifique se ele ainda existe."),
    LANCAMENTO_NAO_ENCONTRADO(404, "Lançamento não encontrado. Verifique se ele ainda existe."),
    RECESSO_NAO_ENCONTRADO(404, "Recesso não encontrado. Verifique se ele ainda existe."),
    CHAMADA_NAO_ENCONTRADA(404, "Chamada não encontrada. Verifique se ela ainda existe."),
    PEDIDO_NAO_ENCONTRADO(404, "Pedido de revistas não encontrado. Verifique se ele ainda existe."),
    EDICAO_NAO_ENCONTRADA(404, "Edição batismal não encontrada. Verifique se ela ainda existe."),
    CANDIDATO_NAO_ENCONTRADO(404, "Candidato não encontrado. Verifique se ele ainda existe."),
    ACOLHIDA_NAO_ENCONTRADA(404, "Pessoa acolhida não encontrada. Verifique se o registro ainda existe."),
    ENCAMINHAMENTO_NAO_ENCONTRADO(404, "Encaminhamento não encontrado. Verifique se ele ainda existe."),
    RELATORIO_NAO_ENCONTRADO(404, "Relatório não encontrado. Verifique se ele ainda existe."),

    // Conflitos de estado e duplicidades
    CONFLITO(409, "Não foi possível concluir porque os dados conflitam com registros já existentes."),
    CPF_JA_CADASTRADO(409, "Já existe uma pessoa cadastrada com este CPF."),
    CONTA_JA_ATIVA(409, "Esta pessoa já possui uma conta de acesso ativa."),
    CONTA_NAO_PENDENTE(409, "A conta não está pendente de ativação."),
    SITUACAO_CONTA_INVALIDA(409, "A situação atual da conta não permite esta operação."),
    CONCESSAO_DUPLICADA(409, "Já existe uma concessão vigente equivalente para esta conta."),
    CONCESSAO_REVOGADA(409, "Uma concessão revogada não pode ser renovada."),
    PARTICIPACAO_DUPLICADA(409, "Esta pessoa já participa deste grupo."),
    MEMBRO_FAMILIA_DUPLICADO(409, "Esta pessoa já é membro desta família."),
    RESPONSAVEL_DUPLICADO(409, "Este responsável já responde por este dependente."),
    EVENTO_JA_CANCELADO(409, "Este evento já está cancelado."),
    ATRIBUICAO_JA_RESPONDIDA(409, "Esta atribuição já possui uma resposta registrada."),
    ESCALA_FORA_DE_RASCUNHO(409, "A escala precisa estar em rascunho para esta alteração."),
    ESCALA_NAO_PUBLICADA(409, "Somente escalas publicadas aceitam resposta."),
    FECHAMENTO_NAO_ABERTO(409, "O fechamento não está aberto para esta operação."),
    FECHAMENTO_NAO_PRESTADO(409, "Somente fechamentos prestados podem ser aprovados."),
    LOTE_FORA_DE_ANALISE(409, "O lote não está aguardando análise."),
    LOTE_NAO_ANALISADO(409, "Somente lotes analisados podem ser aprovados."),
    LOTE_NAO_APROVADO(409, "Somente lotes aprovados podem ser executados."),
    LOTE_NAO_EXECUTADO(409, "Somente lotes executados podem ser revertidos."),
    SEM_VINCULO_VIGENTE(409, "A pessoa não possui vínculo vigente na unidade."),
    NOMEACAO_DUPLICADA(409, "Esta pessoa já possui nomeação vigente equivalente neste escopo."),
    LANCAMENTO_ESTORNADO(409, "Este lançamento está estornado e não admite alteração."),
    LANCAMENTO_NAO_CONCILIADO(409, "Este lançamento não está conciliado."),
    LANCAMENTO_JA_CONCILIADO(409, "Este lançamento já está conciliado."),
    LANCAMENTO_JA_ESTORNADO(409, "Este lançamento já está estornado."),
    PRESTACAO_COM_PENDENCIAS(409, "Há lançamentos pendentes de conciliação neste mês. Concilie todos antes de fechar."),
    PRESTACAO_TRAVADA(409, "A prestação deste mês já foi enviada. Os lançamentos estão travados até devolução ou homologação."),
    PRESTACAO_FORA_DO_FLUXO(409, "A situação atual da prestação não permite esta operação."),
    SOLICITACAO_ENCERRADA(409, "Esta solicitação já está encerrada e não admite movimentação."),
    SOLICITACAO_DUPLICADA(409, "Já há uma solicitação aberta deste tipo para esta pessoa."),
    SOLICITACAO_FORA_DO_FLUXO(409, "A etapa atual da solicitação não permite esta operação."),
    SOLICITACAO_FORA_DA_CUSTODIA(409, "Esta solicitação está sob custódia de outra unidade neste momento."),
    DOCUMENTO_JA_EMITIDO(409, "Este documento já foi emitido e não pode ser alterado."),
    DOCUMENTO_EMISSOR_INCOMPATIVEL(409, "Este tipo de documento não pode ser emitido por esta unidade."),
    DOCUMENTO_BLOQUEADO(409, "Este documento depende de solicitação aprovada antes da emissão."),
    COLETIVO_TIPO_INCOMPATIVEL(409, "Este coletivo não é uma sala da Escola Bíblica Dominical."),
    CHAMADA_EM_RECESSO(409, "Este domingo é recesso da Escola Bíblica Dominical. Não há chamada a registrar."),
    PEDIDO_JA_ENVIADO(409, "O pedido de revistas deste trimestre já foi enviado e não pode ser alterado."),
    GRUPO_ENCERRADO(409, "Este coletivo está dissolvido. O histórico é preservado, mas não aceita novas operações."),
    CADASTRO_PENDENTE_REVISAO(409, "O cadastro encontrado precisa passar por revisão autorizada antes da habilitação."),

    // Regras de negócio
    ESCALA_SEM_ATRIBUICOES(422, "Não é possível publicar uma escala sem atribuições."),
    CATEGORIA_NAO_CONFIGURADA(422, "Esta categoria não está configurada no pacote ministerial."),
    CSV_INVALIDO(422, "Não foi possível interpretar o arquivo CSV. Verifique o formato e as colunas."),
    UNIDADE_INATIVA(422, "A unidade precisa estar ativa para esta operação."),
    MEMBRO_NAO_CONCEDIVEL(422, "O papel de membro é a capacidade básica e não deve ser concedido manualmente."),
    LIDER_SEM_ABRANGENCIA(422, "O papel de líder não recebe abrangência em unidades subordinadas."),
    AVISO_FORA_DE_VIGENCIA(422, "O aviso não está vigente."),
    MESMA_ORIGEM_DESTINO(422, "A unidade de origem e a unidade de destino são iguais."),
    CONTA_SEM_PESSOA(422, "A conta não está associada a uma pessoa cadastrada."),
    LIMITE_FUNCAO_COLETIVO(422, "Cada coletivo tem no máximo três pessoas por função. Destitua uma nomeação vigente antes de instituir outra."),
    NOMEACAO_FORA_DA_UNIDADE(422, "A pessoa precisa ter vínculo vigente na Igreja do coletivo para ser nomeada."),
    DEPARTAMENTO_NAO_CONFIGURADO(422, "Este departamento não está configurado no pacote ministerial."),
    CARGO_NAO_CONFIGURADO(422, "Este cargo não está configurado no pacote ministerial."),
    TIPO_NOMEACAO_INVALIDO(422, "Este tipo de nomeação não é válido para o escopo informado."),
    UNIDADE_NAO_OPERACIONAL(422, "Esta unidade não é uma Igreja operacional — não possui rol nem caixa próprios."),
    REPASSE_FORA_DA_HIERARQUIA(422, "Repasse interno só é permitido entre a Igreja e sua Sede Setorial, ou entre a Sede Setorial e a Sede do Ministério."),
    MOTIVO_OBRIGATORIO(422, "Informe o motivo para registrar esta operação."),
    TIPO_DOCUMENTAL_NAO_CONFIGURADO(422, "Este tipo documental não está configurado."),
    EMISSOR_INCOMPETENTE(422, "Esta unidade não é emissora competente deste tipo documental."),
    DATA_NAO_E_DOMINGO(422, "A Escola Bíblica Dominical acontece aos domingos. Escolha uma data de domingo."),
    CANDIDATO_FORA_DO_FLUXO(409, "A etapa atual do candidato não permite esta operação."),
    EDICAO_FORA_DO_FLUXO(409, "A situação atual da edição batismal não permite esta operação."),
    CANDIDATO_DUPLICADO(409, "Esta pessoa já está no pipeline de batismo ou reconciliação."),
    ENCAMINHAMENTO_FORA_DO_FLUXO(409, "A situação atual do encaminhamento não permite esta operação."),
    RELATORIO_FORA_DO_FLUXO(409, "A situação atual do relatório não permite esta operação."),
    RECESSO_DUPLICADO(409, "Já existe recesso registrado nesta data."),
    QUANTIDADE_INVALIDA(422, "A quantidade precisa ser zero ou maior."),

    // Limite de uso
    MUITAS_TENTATIVAS(429, "Muitas tentativas. Aguarde alguns minutos e tente novamente."),

    // Falhas da plataforma — jamais carregam detalhe técnico ao cliente
    ERRO_INTERNO(500, "Algo deu errado por aqui. Nossa equipe já foi avisada. Tente novamente em instantes."),
    ERRO_SERVICO_EXTERNO(503, "Um serviço necessário está temporariamente indisponível. "
            + "Tente novamente em alguns minutos.");

    private final int statusHttp;
    private final String mensagem;

    CodigoErro(int statusHttp, String mensagem) {
        this.statusHttp = statusHttp;
        this.mensagem = mensagem;
    }

    public int statusHttp() {
        return statusHttp;
    }

    /** Mensagem amigável PT-BR — única copy que o cliente pode receber para este código. */
    public String mensagem() {
        return mensagem;
    }
}
