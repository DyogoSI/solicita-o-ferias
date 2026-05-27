function validateForm(form) {
    var atividadeStr = getValue("WKNumState");
    var atividade = (atividadeStr != null && atividadeStr != "") ? parseInt(atividadeStr) : 0;
    var msg = "";

    // Definição das Variáveis de Etapas
    var INICIO = 3; 
    var OPERACAO_BPO = 4;
    var CORRECAO_SOLICITANTE = 6; 
    var VALIDAR_KIT = 23;
    var GERAR_ARQ_PAGAMENTO = 29; 
    var ASSINAR_KIT = 30; 

    // =========================================================
    // INÍCIO (3) E ETAPA DE CORREÇÃO (6)
    // =========================================================
    if (atividade == 0 || atividade == INICIO || atividade == CORRECAO_SOLICITANTE) { 
        if (form.getValue("empresaColab") == null || form.getValue("empresaColab") == "") { msg += "- Empresa-Filial;\n"; }
        if (form.getValue("dptoObraColab") == null || form.getValue("dptoObraColab") == "") { msg += "- Dpto/Obra do Colaborador;\n"; }
        if (form.getValue("nomeColaborador") == null || form.getValue("nomeColaborador") == "") { msg += "- Nome do Colaborador;\n"; }
        if (form.getValue("havera_abono") == null || form.getValue("havera_abono") == "") { msg += "- Informe se Haverá Abono;\n"; }
        
        if (form.getValue("havera_abono") != "Somente Abono") {
            if (form.getValue("data_inicio_ferias") == null || form.getValue("data_inicio_ferias") == "") { msg += "- Data de Início;\n"; }
            if (form.getValue("data_fim_ferias") == null || form.getValue("data_fim_ferias") == "") { msg += "- Data de Fim;\n"; }
        }
        
        // VALIDAÇÃO DINÂMICA DA TABELA DE CORREÇÃO
        if (atividade == CORRECAO_SOLICITANTE) {
            var indexesCorrecoes = form.getChildrenIndexes("tb_correcoes");
            
            if (indexesCorrecoes.length == 0) {
                msg += "- Ocorreu um atraso no carregamento da tela de correção. Por favor, atualize a página.\n";
            } else {
                var lastIndex = indexesCorrecoes[indexesCorrecoes.length - 1];
                var acaoCor = form.getValue("cpReaberturaChamado_tb___" + lastIndex);
                
                // GRAVA NO CAMPO OCULTO PARA O GATEWAY
                form.setValue("cpReaberturaChamado", acaoCor);

                if (acaoCor == null || acaoCor == "") {
                    msg += "- Selecione uma Ação na caixa de Correção;\n";
                }
                if (form.getValue("cpParecerReabertura_tb___" + lastIndex) == null || form.getValue("cpParecerReabertura_tb___" + lastIndex) == "") {
                    msg += "- Preencha a Resposta/Parecer na caixa de Correção;\n";
                }
            }
        }
    }

    // =========================================================
    // OPERAÇÃO BPO (4)
    // =========================================================
    if (atividade == OPERACAO_BPO) { 
        var indexesBPO = form.getChildrenIndexes("tb_bpo");
        
        if (indexesBPO.length == 0) {
            msg += "- O painel de Avaliação do BPO não foi carregado corretamente. Atualize a página.\n";
        } else {
            var lastBPO = indexesBPO[indexesBPO.length - 1];
            var decisaoBPO = form.getValue("cpDecisaoRH_tb___" + lastBPO);
            
            // GRAVA NO CAMPO OCULTO PARA O GATEWAY
            form.setValue("cpDecisaoRH", decisaoBPO);
            
            if (decisaoBPO == null || decisaoBPO == "") { 
                msg += "- Decisão do BPO (Aprovado ou Devolver);\n"; 
            }
            
            if (decisaoBPO == "Incorreto") {
                if (form.getValue("cpParecercol2_tb___" + lastBPO) == null || form.getValue("cpParecercol2_tb___" + lastBPO) == "") { 
                    msg += "- Parecer/Justificativa obrigatório ao devolver solicitação;\n"; 
                }
            } else if (decisaoBPO == "Correto") {
                if (form.getValue("cpFlagCadastro_tb___" + lastBPO) != "on") { msg += "- Flag de Controle (Cadastro Lançado);\n"; }
                if (form.getValue("cpFlagCalculo_tb___" + lastBPO) != "on") { msg += "- Flag de Controle (Cálculo Efetuado);\n"; }
                if (form.getValue("cpFlagKitFerias_tb___" + lastBPO) != "on") { msg += "- Flag de Controle (Kit Férias Gerado);\n"; }
            }
        }
    }

    // =========================================================
    // VALIDAR KIT (23)
    // =========================================================
    if (atividade == VALIDAR_KIT) {
        var indexesKit = form.getChildrenIndexes("tb_validar_kit");
        
        if (indexesKit.length == 0) {
            msg += "- O painel de Validação não foi carregado corretamente. Atualize a página.\n";
        } else {
            var lastKit = indexesKit[indexesKit.length - 1];
            var decisaoValidacao = form.getValue("cpAprovacaoValidacaoKit_tb___" + lastKit);
            
            // GRAVA NO CAMPO OCULTO PARA O GATEWAY
            form.setValue("cpAprovacaoValidacaoKit", decisaoValidacao);
            
            if (decisaoValidacao == null || decisaoValidacao == "") { 
                msg += "- Decisão da Validação do Kit;\n"; 
            }
            if (decisaoValidacao == "1") { 
                if (form.getValue("cpAnexosValidadosKit_tb___" + lastKit) != "on") {
                    msg += "- Você precisa marcar a checkbox declarando que leu e validou os anexos.\n";
                }
            }
        }
    }

    // =========================================================
    // GERAR ARQUIVO BANCÁRIO (29) E ASSINAR KIT (30)
    // =========================================================
    if (atividade == GERAR_ARQ_PAGAMENTO) {
        if (form.getValue("cpArquivoBancario") != "on") { msg += "- Flag 'Arquivo Bancário Gerado';\n"; }
        if (form.getValue("cpLancamentoFinanceiro") != "on") { msg += "- Flag 'Lançamento Financeiro Realizado';\n"; }
    }

    if (atividade == ASSINAR_KIT) {
        if (form.getValue("cpKitAssinado") != "on") { msg += "- Confirmação de Assinatura do Kit de Férias;\n"; }
    }

    if (msg != "") {
        throw "Por favor, preencha os seguintes campos obrigatórios:\n\n" + msg;
    }
}