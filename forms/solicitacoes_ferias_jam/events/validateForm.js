function validateForm(form) {
    var atividade = parseInt(getValue("WKNumState"));
    var msg = "";

    // =========================================================
    // INÍCIO (0 ou 3) E CORREÇÃO (6)
    // =========================================================
    if (atividade == 0 || atividade == 3 || atividade == 6) { 
        if (form.getValue("nome_colaborador") == null || form.getValue("nome_colaborador") == "") { msg += "- Nome do Colaborador;\n"; }
        if (form.getValue("obra_depto_colaborador") == null || form.getValue("obra_depto_colaborador") == "") { msg += "- Obra/Departamento;\n"; }
        if (form.getValue("data_inicio_ferias") == null || form.getValue("data_inicio_ferias") == "") { msg += "- Data de Início;\n"; }
        if (form.getValue("data_fim_ferias") == null || form.getValue("data_fim_ferias") == "") { msg += "- Data de Fim;\n"; }
        if (form.getValue("havera_abono") == null || form.getValue("havera_abono") == "") { msg += "- Informe se Haverá Abono;\n"; }
    }

    // =========================================================
    // RESPOSTA RH (Atividade 4)
    // =========================================================
    if (atividade == 4) { 
        if (form.getValue("cpDecisaoRH") == null || form.getValue("cpDecisaoRH") == "") { 
            msg += "- Decisão (Enviar solução ou Devolver);\n"; 
        }
        if (form.getValue("cpDecisaoRH") == "Incorreto" && (form.getValue("cpParecercol2") == null || form.getValue("cpParecercol2") == "")) { 
            msg += "- É obrigatório preencher o Parecer do RH justificando a devolução.\n"; 
        }
    }

    // =========================================================
    // AÇÃO SOLICITANTE / REABERTURA (Atividade 11)
    // =========================================================
    if (atividade == 11) {
        if (form.getValue("cpReaberturaChamado") == null || form.getValue("cpReaberturaChamado") == "") { 
            msg += "- Ação do Solicitante (Finalizar, Reencaminhar ou Cancelar);\n"; 
        }
    }

    if (msg != "") {
        throw "Por favor, preencha os seguintes campos obrigatórios:\n\n" + msg;
    }
}