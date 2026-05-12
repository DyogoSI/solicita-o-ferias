function displayFields(form, customHTML) {
    form.setShowDisabledFields(true);
    form.setHidePrintLink(true);

    var atividadeStr = getValue("WKNumState");
    var atividade = (atividadeStr != null && atividadeStr != "") ? parseInt(atividadeStr) : 0;
    var utilizador = getValue("WKUser");
    var numProcesso = getValue("WKNumProces");

    // =========================================================
    // NÚMERO DA SOLICITAÇÃO
    // =========================================================
    if (numProcesso != null && numProcesso > 0) {
        form.setValue("num_solicitacao", numProcesso);
    }

    // =========================================================
    // INÍCIO (0 ou 3) - Oculta painéis e preenche automáticos
    // =========================================================
    if (atividade == 0 || atividade == 3) {
        var sdf = new java.text.SimpleDateFormat("dd/MM/yyyy");
        form.setValue("data_abertura", sdf.format(new java.util.Date()));

        var filter = new java.util.HashMap();
        filter.put("colleaguePK.colleagueId", utilizador);
        var colleague = getDatasetValues("colleague", filter);
        
        if (colleague.size() > 0) {
            form.setValue("nome_solicitante", colleague.get(0).get("colleagueName"));
            var email = colleague.get(0).get("mail");
            if (email != null) { form.setValue("email_solicitante", email); }
        }

        // INJEÇÃO DE CSS: Esconde Resposta RH e Ação Solicitante
        customHTML.append("<style>");
        customHTML.append("  #divAnalise, #divReabertura { display: none !important; }");
        customHTML.append("</style>");
    }

    // =========================================================
    // RESPOSTA RH (Atividade 4)
    // =========================================================
    if (atividade == 4) {
        var filter = new java.util.HashMap();
        filter.put("colleaguePK.colleagueId", utilizador);
        var colleague = getDatasetValues("colleague", filter);
        if (colleague.size() > 0) {
            form.setValue("cpRespGestor2", colleague.get(0).get("colleagueName"));
        }

        // Oculta apenas o painel de Ação Solicitante (Reabertura)
        customHTML.append("<style>");
        customHTML.append("  #divReabertura { display: none !important; }");
        customHTML.append("</style>");
    }

    // =========================================================
    // CORREÇÃO DA SOLICITAÇÃO (Atividade 6)
    // =========================================================
    if (atividade == 6) {
        customHTML.append("<style>");
        customHTML.append("  #divReabertura { display: none !important; }");
        customHTML.append("</style>");
        
        customHTML.append("<script>$(function() { ");
        customHTML.append("  $('#cpDecisaoRH').css('pointer-events', 'none').attr('readonly', true); ");
        customHTML.append("  $('#cpParecercol2').attr('readonly', true); ");
        customHTML.append("});</script>");
    }

    // =========================================================
    // RESPOSTA SOLICITAÇÃO / AÇÃO FINAL (Atividade 11)
    // =========================================================
    if (atividade == 11) {
        customHTML.append("<script>$(function() { ");
        customHTML.append("  $('#cpDecisaoRH').css('pointer-events', 'none').attr('readonly', true); ");
        customHTML.append("  $('#cpParecercol2').attr('readonly', true); ");
        customHTML.append("});</script>");
    }
}