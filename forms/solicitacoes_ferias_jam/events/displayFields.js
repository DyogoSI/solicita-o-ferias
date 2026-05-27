function displayFields(form, customHTML) {
    form.setShowDisabledFields(true);
    form.setHidePrintLink(true);

    var atividadeStr = getValue("WKNumState");
    var atividade = (atividadeStr != null && atividadeStr != "") ? parseInt(atividadeStr) : 0;
    var utilizador = getValue("WKUser");
    var numProcesso = getValue("WKNumProces");

    // Definição das Variáveis de Etapas
    var INICIO = 3; 
    var OPERACAO_BPO = 4; 
    var CORRECAO_SOLICITANTE = 6; 
    var VALIDAR_KIT = 23; 
    var GERAR_ARQ_PAGAMENTO = 29; 
    var ASSINAR_KIT = 30; 

    customHTML.append("<script> var ATIVIDADE_ATUAL = " + atividade + "; </script>");

    if (numProcesso != null && numProcesso > 0) {
        form.setValue("num_solicitacao", numProcesso);
    }

    // Busca o nome do usuário atual e passa para o Frontend
    var filter = new java.util.HashMap();
    filter.put("colleaguePK.colleagueId", utilizador);
    var colleague = getDatasetValues("colleague", filter);
    var nomeAtual = "";
    if (colleague.size() > 0) {
        nomeAtual = colleague.get(0).get("colleagueName");
    }
    customHTML.append("<script> var NOME_ATUAL = '" + nomeAtual + "'; </script>");

    // Verifica se já existem registros no histórico das tabelas
    var temBpo = (form.getChildrenIndexes("tb_bpo").length > 0);
    var temCorrecao = (form.getChildrenIndexes("tb_correcoes").length > 0);
    var temValidarKit = (form.getChildrenIndexes("tb_validar_kit").length > 0);

    // =========================================================
    // VERIFICA SE OS PAINÉIS PARALELOS JÁ POSSUEM ALGUM DADO
    // =========================================================
    var valAssinatura = form.getValue("cpKitAssinado");
    var kitPreenchido = (valAssinatura != null && valAssinatura != "");
    
    var valArqBancario = form.getValue("cpArquivoBancario");
    var valLancFin = form.getValue("cpLancamentoFinanceiro");
    var valParecerFin = form.getValue("cpParecerArquivoPagamento");
    var finPreenchido = ((valArqBancario != null && valArqBancario != "") || 
                         (valLancFin != null && valLancFin != "") || 
                         (valParecerFin != null && valParecerFin.trim() != ""));

    // =========================================================
    // ETAPA: INÍCIO E ABERTURA (Atividade 0 ou 3)
    // =========================================================
    if (atividade == 0 || atividade == INICIO) {
        var sdf = new java.text.SimpleDateFormat("dd/MM/yyyy");
        form.setValue("data_abertura", sdf.format(new java.util.Date()));
        form.setValue("nome_solicitante", nomeAtual);

        // Esconde BPO e todos os painéis avançados/correção
        customHTML.append("<style>");
        customHTML.append("  #panel-bpo, #panel-correcoes, #panel-validar-kit, #panel-assinar-kit, #panel-arquivo-pagamento { display: none !important; }");
        customHTML.append("</style>");
    } 
    else {
        // Congela os Dados Iniciais de Férias e Colaborador para qualquer etapa após a Abertura
        customHTML.append("<script>$(function() { ");
        customHTML.append("  $('#panel-dados-colaborador, #panel-dados-ferias').find('input, select, textarea').attr('readonly', true).css('pointer-events', 'none'); ");
        customHTML.append("  $('#panel-dados-colaborador, #panel-dados-ferias').find('input[type=checkbox]').attr('disabled', true); ");
        customHTML.append("});</script>");
    }

    // =========================================================
    // ETAPA: OPERAÇÃO BPO (Atividade 4)
    // =========================================================
    if (atividade == OPERACAO_BPO) {
        customHTML.append("<style> #panel-assinar-kit, #panel-arquivo-pagamento { display: none !important; } </style>");
        
        if (!temCorrecao) customHTML.append("<style> #panel-correcoes { display: none !important; } </style>");
        if (!temValidarKit) customHTML.append("<style> #panel-validar-kit { display: none !important; } </style>");
        
        freezeAllHistoryTables(customHTML); 
    }

    // =========================================================
    // ETAPA: CORREÇÃO / SOLICITANTE (Atividade 6)
    // =========================================================
    if (atividade == CORRECAO_SOLICITANTE) {
        customHTML.append("<style> #panel-assinar-kit, #panel-arquivo-pagamento { display: none !important; } </style>");
        
        if (!temBpo) customHTML.append("<style> #panel-bpo { display: none !important; } </style>");
        if (!temValidarKit) customHTML.append("<style> #panel-validar-kit { display: none !important; } </style>");
        
        freezeAllHistoryTables(customHTML);
    }

    // =========================================================
    // ETAPA: VALIDAR KIT (Atividade 23)
    // =========================================================
    if (atividade == VALIDAR_KIT) {
        customHTML.append("<style> #panel-assinar-kit, #panel-arquivo-pagamento { display: none !important; } </style>");
        
        if (!temCorrecao) customHTML.append("<style> #panel-correcoes { display: none !important; } </style>");
        if (!temBpo) customHTML.append("<style> #panel-bpo { display: none !important; } </style>");
        
        freezeAllHistoryTables(customHTML);
    }

    // =========================================================
    // ETAPAS PARALELAS: GERAR ARQ (29) / ASSINAR KIT (30)
    // =========================================================
    if (atividade == GERAR_ARQ_PAGAMENTO || atividade == ASSINAR_KIT) {
        if (!temCorrecao) customHTML.append("<style> #panel-correcoes { display: none !important; } </style>");
        if (!temValidarKit) customHTML.append("<style> #panel-validar-kit { display: none !important; } </style>");
        
        if (atividade == GERAR_ARQ_PAGAMENTO) {
            // Se estou no Financeiro, avalia o painel do Colaborador
            if (kitPreenchido) {
                // Colaborador já assinou: Exibe congelado
                customHTML.append("<script>$(function() { $('#panel-assinar-kit').find('input[type=checkbox]').attr('disabled', true); });</script>");
            } else {
                // Colaborador não assinou: Oculta o painel
                customHTML.append("<style> #panel-assinar-kit { display: none !important; } </style>");
            }
        } 
        else if (atividade == ASSINAR_KIT) {
            // Se estou no Colaborador, avalia o painel do Financeiro
            if (finPreenchido) {
                // Financeiro já preencheu: Exibe congelado
                customHTML.append("<script>$(function() { ");
                customHTML.append("  $('#panel-arquivo-pagamento').find('input, textarea').attr('readonly', true).css('pointer-events', 'none'); ");
                customHTML.append("  $('#panel-arquivo-pagamento').find('input[type=checkbox]').attr('disabled', true); ");
                customHTML.append("});</script>");
            } else {
                // Financeiro não preencheu: Oculta o painel
                customHTML.append("<style> #panel-arquivo-pagamento { display: none !important; } </style>");
            }
        }
        
        freezeAllHistoryTables(customHTML);
    }

    // =========================================================
    // FUNÇÃO AUXILIAR - CONGELA O HISTÓRICO DAS GAVETAS
    // =========================================================
    function freezeAllHistoryTables(html) {
        html.append("<script>$(function() { ");
        // Bloqueia BPO Antigos
        html.append("  $('[name^=\"cpRespGestor2_tb___\"]').attr('readonly', true).css('pointer-events', 'none'); ");
        html.append("  $('[name^=\"cpDecisaoRH_tb___\"]').attr('readonly', true).css('pointer-events', 'none'); ");
        html.append("  $('[name^=\"cpFlagCadastro_tb___\"]').attr('disabled', true); ");
        html.append("  $('[name^=\"cpFlagCalculo_tb___\"]').attr('disabled', true); ");
        html.append("  $('[name^=\"cpFlagKitFerias_tb___\"]').attr('disabled', true); ");
        html.append("  $('[name^=\"cpParecercol2_tb___\"]').attr('readonly', true).css('pointer-events', 'none'); ");
        
        // Bloqueia Correções Antigas
        html.append("  $('[name^=\"cpReaberturaChamado_tb___\"]').attr('readonly', true).css('pointer-events', 'none'); ");
        html.append("  $('[name^=\"cpParecerReabertura_tb___\"]').attr('readonly', true).css('pointer-events', 'none'); ");
        
        // Bloqueia Validação Antigas
        html.append("  $('[name^=\"cpAprovacaoValidacaoKit_tb___\"]').attr('readonly', true).css('pointer-events', 'none'); ");
        html.append("  $('[name^=\"cpAnexosValidadosKit_tb___\"]').attr('disabled', true); ");
        html.append("  $('[name^=\"cpParecerValidacaoKit_tb___\"]').attr('readonly', true).css('pointer-events', 'none'); ");
        html.append("});</script>");
    }
}