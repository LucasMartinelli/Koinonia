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
