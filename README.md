# Maume

Site pessoal de Mauricio Menezes, em português e inglês: <https://mau-me.github.io/>

Feito com [Hugo](https://gohugo.io/) e o tema [hugo-coder](https://github.com/luizdepra/hugo-coder), que está copiado em `themes/`.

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
   - `draft`: `false`, para publicar.
5. Escreva o texto da página de detalhes abaixo dos campos.

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `config.toml` | Menus, redes sociais e idiomas |
| `content/` | Páginas; as em inglês terminam em `.en.md` |
| `layouts/` | Ajustes sobre os templates do tema |
| `i18n/` | Textos traduzidos dos layouts |
| `assets/scss/custom.scss` | Estilos próprios |
| `static/` | Slides, capas e ícones |

## Deploy

Cada push na `main` publica o site no GitHub Pages pelo workflow `.github/workflows/hugo.yml`.
