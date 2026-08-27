# Guia para Claude — IMC FitPro

## Visão geral

IMC FitPro é uma calculadora de Índice de Massa Corporal (IMC), em português do Brasil, construída com HTML, CSS e JavaScript puro. Não há framework, gerenciador de pacotes, processo de build ou dependências locais.

| Arquivo | Responsabilidade |
| --- | --- |
| `index.html` | Estrutura semântica, conteúdo em pt-BR, SVGs inline, metadados SEO e JSON-LD. |
| `style.css` | Design tokens, temas claro/escuro, layout responsivo, componentes e animações. |
| `script.js` | Cálculo, validação, renderização, tema, histórico e ações de copiar/compartilhar. |
| `README.md` | Documentação de uso e funcionalidades públicas. |

## Como executar e verificar

Não instale dependências. Para desenvolvimento local, execute:

```bash
python3 -m http.server 8000
```

Depois, abra `http://localhost:8000`. Também é possível abrir `index.html` diretamente, mas o servidor local é preferível ao validar funcionalidades de navegador.

Não existe suíte de testes, linter ou formatador configurado. Após mudanças, faça validação manual no navegador, em viewport desktop e móvel.

## Regras de domínio

- A fórmula é `IMC = peso (kg) / altura (m)²`.
- Aceite vírgula decimal nos campos numéricos. `parseNumber()` já normaliza vírgula para ponto.
- A altura aceita metros (`1,75`) ou centímetros (`175`); valores maiores que `3` são convertidos para metros.
- Valide peso entre 20 e 400 kg e altura entre 0,5 e 2,8 m.
- As faixas da OMS ficam em `BMI_CATEGORIES`. Ao alterar limites, nome, cor ou recomendações, mantenha em sincronia: categoria no JavaScript, `data-range` da tabela em `index.html`, classes de badge/cores no CSS e textos do README/FAQ/JSON-LD quando aplicável.
- A faixa saudável é calculada com IMC 18,5–24,9. A hidratação é uma estimativa de 35 ml/kg/dia.
- Trate o IMC como indicador geral, nunca como diagnóstico médico. Preserve o aviso e evite linguagem médica definitiva.

## Estado e persistência

- Estado em memória: `currentGender` e `lastCalculatedData`.
- Preferência de tema: `localStorage['imcp_theme_pref']`, com valores `light` ou `dark`.
- Histórico: `localStorage['imcp_history_v1']`, uma lista JSON de no máximo 15 entradas, mais recente primeiro.
- Preserve compatibilidade com entradas antigas do histórico: `renderHistory()` espera `id`, `date`, `time`, `weight`, `height`, `bmi`, `category` e opcionalmente `color`.
- O JavaScript é inicializado dentro de `DOMContentLoaded`; mantenha novos listeners e acessos ao DOM dentro desse escopo.

## Convenções de implementação

- Use JavaScript moderno sem bibliotecas e mantenha a lógica organizada nas seções comentadas existentes.
- Prefira `textContent` para conteúdo dinâmico. Caso use `innerHTML`, não inclua dados não confiáveis do usuário.
- Ao adicionar ou renomear um `id`, atualize os seletores correspondentes em `script.js`.
- Ao criar componentes visuais, use as custom properties existentes (`--primary`, `--bg-*`, `--text-*`, raios e transições) para que ambos os temas continuem consistentes. Não fixe cores de tema em componentes, exceto cores semânticas de categorias.
- Preserve os breakpoints de 860 px (coluna única) e 580 px (mobile compacto), ou valide explicitamente quaisquer alterações responsivas.
- Todo texto de interface deve permanecer em pt-BR; mantenha `lang="pt-BR"` e formatos locais de data/hora/número.
- Preserve a semântica e acessibilidade: `label` ligado ao campo, `aria-live` para toasts, estado dos rádios de gênero em `aria-checked`, e rótulos acessíveis nos botões de ícone.

## Checklist de mudança

1. Teste entradas válidas em kg e altura em cm e metros, inclusive vírgula decimal.
2. Teste validações de peso/altura inválidos e a limpeza dos erros ao editar.
3. Confira o cálculo, a categoria, o ponteiro do medidor, a faixa saudável e a hidratação.
4. Confira tema claro/escuro e recarregue a página para validar persistência.
5. Confira criação, remoção individual e limpeza do histórico; confirme o limite de 15 itens.
6. Teste copiar e compartilhar, considerando o fallback para área de transferência.
7. Verifique desktop e telas abaixo de 860 px e 580 px, incluindo navegação por teclado.
8. Se mudar texto público, revise SEO, FAQ e JSON-LD de `index.html` para evitar informações contraditórias.
