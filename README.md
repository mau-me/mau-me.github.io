# Maume

Site pessoal de Mauricio Menezes, em português e inglês: <https://mau-me.github.io/>

Feito com [Hugo](https://gohugo.io/) e visual próprio, em `layouts/` e `assets/`. O tema [hugo-coder](https://github.com/luizdepra/hugo-coder), copiado em `themes/`, ainda fornece as metatags e os links de RSS.

## Rodar localmente

Instale o Hugo **extended** 0.124.1, a mesma versão usada no deploy, e execute:

```sh
hugo server
```

O site fica em <http://localhost:1313/>. Use `hugo server -D` para ver também os rascunhos.

## Adicionar uma apresentação

1. Coloque os slides em `static/presentations/minha_apresentacao.html`.
2. Coloque a capa em `static/images/presentations/minha_apresentacao.png`.
3. Crie as páginas nos dois idiomas:

   ```sh
   hugo new content apresentacoes/minha_apresentacao.md
   hugo new content presentations/minha_apresentacao.en.md
   ```

4. Preencha os campos das duas páginas:
   - `translationKey`: o mesmo valor nas duas, para a troca de idioma funcionar.
   - `featuredImage`: `/images/presentations/minha_apresentacao.png`
   - `externalLink`: `/presentations/minha_apresentacao.html`
   - `slides`: o número de slides.
   - `event`, `writtenPart` e `featured` (opcionais): onde foi apresentada, o link da parte escrita e se aparece na página inicial.
   - `draft`: `false`, para publicar.
5. Escreva o texto da página de detalhes abaixo dos campos.

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `config.toml` | Menus, redes sociais e idiomas |
| `content/` | Páginas; as em inglês terminam em `.en.md` |
| `data/resume.yaml` | Experiência e formação, nos dois idiomas |
| `layouts/` | Templates das páginas |
| `i18n/` | Textos traduzidos dos layouts |
| `assets/css/site.css` | Estilos |
| `assets/js/terminal.js` | Linha de comando: comandos, SQL e autocompletar |
| `assets/js/wind.js` | Campo de vento da página inicial |
| `static/` | Slides, capas, fontes e ícones |
| `PRODUCT.md` | Público e objetivos do site |

## Terminal

Cada página é a saída de um comando. O menu do `config.toml` define, em `params`, o comando mostrado (`cmd`) e o nome do arquivo que `ls`, `cat` e `cd` aceitam (`file`). Um item novo no menu já aparece no terminal. Os textos dos comandos ficam em `i18n/`.

## Deploy

Cada push na `main` publica o site no GitHub Pages pelo workflow `.github/workflows/hugo.yml`.
