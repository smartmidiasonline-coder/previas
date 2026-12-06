# Kit de prévias · Smart Mídias

Cada negócio ganha uma pasta própria neste repositório, e o link sai automático:

`https://smartmidiasonline-coder.github.io/previas/NOME-DA-PASTA/`

## Passo a passo para uma prévia nova

1. **Crie a pasta** do negócio, com letras minúsculas, sem acento e com hífen (ex.: `pizzaria-do-jaca`).
2. **Coloque dentro dela:**
   - `index.html`: o site. Dá pra partir de uma cópia do `espaco-kidds/index.html` ou de um site novo feito com o Claude.
   - `img/`: as fotos do negócio, em `.webp` ou `.jpg`, com uns 720 a 1200 px de largura.
   - `og.jpg`: a imagem que aparece quando o link é mandado no WhatsApp (1200×630).
3. **Cole o cabeçalho** de `cabecalho.html` dentro do `<head>` e troque:
   - `NOME DO NEGÓCIO`, `DESCRIÇÃO CURTA` e `NOME-DA-PASTA`.
4. **Cole a faixa de prévia** de `faixa-previa.html` logo depois do `<body>` e troque o nome do negócio.
5. **Confira os WhatsApps:**
   - Os botões do site levam para o WhatsApp **do negócio**.
   - A faixa "Quero este site" leva para o **seu** WhatsApp.
6. **Envie (commit)** e espere 1 ou 2 minutos para a página atualizar.

## Checklist antes de mandar para o cliente

- [ ] Abriu certinho no celular
- [ ] Botões de WhatsApp testados
- [ ] Mandou o link para você mesmo e a imagem de prévia apareceu
- [ ] A linha `noindex` está no cabeçalho (impede a prévia de aparecer no Google)
- [ ] Endereço, horário e telefone conferidos no Google/Instagram do negócio

## Mensagem sugerida para o cliente

> Oi, [nome]! Tudo bem? Sou o Matheus, da Smart Mídias. Montei uma prévia de como poderia ficar o site de vocês, já com as fotos do Instagram: [link]
> Dá uma olhada com calma no celular. Se curtir, te explico como colocamos no ar com o domínio de vocês e anúncios trazendo clientes direto pro WhatsApp.
