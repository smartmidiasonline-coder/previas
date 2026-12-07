/* =====================================================================
   CONFIGURAÇÃO DO SITE — edite SÓ ESTE ARQUIVO para trocar contatos e
   IDs de conversão. Todos os botões de WhatsApp, telefone e eventos do
   Google Ads usam os valores daqui.
   ===================================================================== */
window.RR_CONFIG = {

  /* WhatsApp no formato internacional, só números: 55 + DDD + número */
  whatsapp: '5531900000000',

  /* Telefone para os links tel: (formato internacional com +) */
  telefone: '+5531900000000',

  /* Mensagem inicial dos botões. {assunto} é trocado pelo assunto do botão
     (ex.: "regularização de imóvel", "inventário"). */
  mensagemPadrao: 'Olá, Raphael! Vim pelo site e gostaria de falar sobre {assunto}.',

  /* ---------------- Google Ads ----------------
     1. Google Ads > Metas > Conversões > Nova ação de conversão > Site
     2. Crie uma ação para cada tipo abaixo (ou use a mesma para todas)
     3. Copie o ID (AW-...) e o "rótulo" de cada uma e cole aqui.
     Enquanto o ID tiver "XXXX", a tag não é carregada e os eventos só
     aparecem no console do navegador (modo de teste). */
  googleAdsId: 'AW-XXXXXXXXX',
  conversoes: {
    whatsapp:   'AW-XXXXXXXXX/LABEL_WHATSAPP',    // clique em qualquer botão de WhatsApp
    formulario: 'AW-XXXXXXXXX/LABEL_FORMULARIO',  // envio do formulário
    telefone:   'AW-XXXXXXXXX/LABEL_TELEFONE',    // clique em link tel:
    obrigado:   ''                                // opcional: conversão na página /obrigado.html
                                                  // (deixe vazio se já conta o "formulario", p/ não contar em dobro)
  },

  /* Opcional: ID do Google Analytics 4 (G-XXXXXXX). Deixe vazio se não usar. */
  ga4Id: '',

  /* ---------------- Origem do lead (UTMs / gclid) ---------------- */
  incluirOrigemNaMensagem: true,  // adiciona "Origem: google / cpc / campanha" no fim da mensagem
  incluirGclidNaMensagem: false,  // true = inclui o gclid completo (útil p/ importar conversões offline)

  /* Depois de enviar o formulário, leva o visitante para /obrigado.html */
  redirecionarParaObrigado: true
};
