# Plano do site do @work no modelo do landonorris.com

## O que a referência faz (desktop e celular)

| Cena da referência | Como funciona |
|---|---|
| Entrada | Tela cheia, sem cabeçalho pesado: logo à esquerda, marca no centro, botão de destaque (lima) e menu à direita. |
| Início | Fundo claro com linhas de relevo. O rosto ocupa o centro; sob o cursor, uma tinta líquida revela o capacete e mancha o fundo. No celular, o nome fica embaixo do logo. |
| Mensagem | Ao rolar, a tela vira um cartão que encolhe sobre fundo escuro. Duas linhas gigantes passam por trás (serifa lima + grotesca branca) e uma assinatura é desenhada por cima. |
| Manifesto | Volta ao claro: frase enorme e fotos espalhadas em tamanhos e alturas diferentes, cada uma em sua velocidade, com legendas pequenas (local, ano). |
| On / Off Track | Duas metades com títulos gigantes (serifa + grotesca) e fotos recortadas; o mouse expande um lado. |
| Hall da fama | Fundo escuro, grade de capacetes com nome e ano; o cursor anima cada peça. |
| Campeão | Claro, título enorme à esquerda, colagem de fotos à direita e botão da loja. |
| Parceiros e redes | Faixa de logos e cartões em leque. |
| Rodapé | Painel escuro de cantos arredondados: frase gigante, capacete no centro, links e redes. |

Linguagem: tipografia enorme com duas famílias (serifa fina + grotesca pesada em caixa alta), legendas mínimas em caixa alta, muito espaço vazio, uma cor de destaque só, cursor personalizado, botões magnéticos, rolagem suave.

## Cenas do @work

Troca: o lima vira o menta da marca (#7DF0C8). Fotos: as de Goiânia e as telas reais do app que já estão em `img/`. Onde faltar foto melhor, o espaço fica marcado com `data-slot` para trocar depois.

| # | Cena | Equivalente | Conteúdo |
|---|---|---|---|
| 0 | Pré-carregamento | Entrada | Fundo preto, @ no centro, contador real de 0 a 100, textos nos cantos e pulsos de radar no lugar de brasas. Sai com uma cortina que sobe. |
| 1 | Início | Capacete | Fundo claro com relevo. Círculo de Goiânia no centro com a tinta líquida revelando a outra Goiânia. "@WORK" gigante atrás do círculo. Cantos: Rede profissional por proximidade, Goiânia, GO, Explore o @work. Botão Baixar o app ↗. Camadas com profundidade no mouse. |
| 2 | Mensagem | Mensagem do Lando | O início vira cartão que encolhe sobre o escuro; linhas gigantes passam por trás; um @ é desenhado em menta. |
| 3 | Manifesto | Redefining limits | "Você já esteve a poucos passos da pessoa certa." com fotos espalhadas em velocidades diferentes e legendas. |
| 4 | Radar | Experiência 3D | Cena presa: o radar de 100 m ganha pessoas, o celular entra e a tela troca para Conectar. |
| 5 | Ofereço / Procuro | On / Off Track | Duas metades interativas, títulos gigantes, posts de exemplo e telas do app. |
| 6 | Como funciona | Hall da fama | Galeria horizontal por arraste: celular grande no centro, título gigante atrás, número e texto de cada passo. |
| 7 | Sua localização é sua | Calendário | Lista numerada com linhas finas; o cursor mostra a tela correspondente; clicar abre o detalhe. Textos tirados da política de privacidade. |
| 8 | Baixe o @work | Campeão | Título enorme, colagem de telas e botão da App Store. |
| 9 | Quem está por perto | Parceiros | Faixa de profissões em movimento. |
| 10 | Rodapé | Rodapé | Painel escuro com a frase da marca, @ no centro, links e o @work gigante revelado no fim. |

Menu em tela cheia: fotos à esquerda que trocam no hover; à direita Início, O @work, Como funciona, Ofereço e procuro, Privacidade, Baixar o app; contato embaixo.

## Decisões

- HTML estático com GSAP, ScrollTrigger e Lenis guardados no próprio repositório. O site está no GitHub Pages, que serve arquivos estáticos; não precisa de Next.js para ter as mesmas animações.
- Sem preços, números ou dados inventados. Textos vêm do site atual, do app e da política de privacidade.
- Celular: rolagem nativa, composições verticais, o @work grande embaixo do círculo, acesso rápido ao botão Baixar.
- Movimento reduzido: sem rolagem suave e sem animações longas; o conteúdo aparece direto.
