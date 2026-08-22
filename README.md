# 🚀 IMC FitPro — Calculadora de IMC Moderna

Uma aplicação web moderna, responsiva e esteticamente refinada para cálculo do **Índice de Massa Corporal (IMC)**, diagnóstico de peso ideal e recomendações de saúde personalizadas.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

---

## ✨ Funcionalidades

- 🎨 **Interface Moderna & Glassmorphism**: Visual refinado com sombras suaves, gradientes dinâmicos e desfoque de fundo.
- 🌓 **Tema Claro e Escuro (Dark/Light Mode)**: Alternância suave com persistência da preferência no `localStorage`.
- 📊 **Medidor Visual de IMC (Gauge)**: Barra dinâmica e segmentada por cores com ponteiro indicador animado.
- 🔢 **Contador Numérico Animado**: Transição fluida até o valor final do IMC calculado.
- ⚖️ **Cálculo da Faixa de Peso Saudável**: Informa o peso mínimo e máximo recomendado para a altura e a diferença necessária para atingir o peso normal.
- 💧 **Meta de Hidratação Diária**: Cálculo da recomendação hídrica diária baseada no peso corporal (~35ml/kg).
- 💡 **Dicas e Recomendações Personalizadas**: Orientações de nutrição, treino e hábitos para cada faixa de classificação da OMS.
- 📋 **Tabela de Referência da OMS Interativa**: Destaque automático da linha correspondente ao resultado calculado.
- 📜 **Histórico de Medições**: Salva as últimas consultas no navegador com data, hora, peso, altura e classificação (com opção de exclusão individual ou total).
- 📲 **Copiar e Compartilhar**: Exportação rápida do resumo formatado para a área de transferência ou via Web Share API.
- 📱 **Totalmente Responsivo**: Otimizado para smartphones, tablets e desktops.

---

## 🧮 Como o IMC é Calculado

O Índice de Massa Corporal (IMC) é o padrão adotado pela **Organização Mundial da Saúde (OMS)**:

$$\text{IMC} = \frac{\text{Peso (kg)}}{\text{Altura (m)} \times \text{Altura (m)}}$$

### Tabela de Classificação da OMS

| Classificação | IMC ($\text{kg/m}^2$) |
| :--- | :--- |
| **Abaixo do peso** | $< 18.5$ |
| **Peso normal** | $18.5 - 24.9$ |
| **Sobrepeso** | $25.0 - 29.9$ |
| **Obesidade Grau I** | $30.0 - 34.9$ |
| **Obesidade Grau II** | $35.0 - 39.9$ |
| **Obesidade Grau III** | $\ge 40.0$ |

---

## 🚀 Como Executar o Projeto

Não é necessária nenhuma instalação de dependências ou servidor complexo:

1. Abra o arquivo `index.html` diretamente em qualquer navegador moderno (Chrome, Edge, Firefox, Safari, etc.).
2. Ou utilize a extensão **Live Server** no VS Code/Cursor ou um servidor estático simples com Python:

```bash
# Executando um servidor local rápido (opcional):
python3 -m http.server 8000
```
Em seguida, acesse no navegador: `http://localhost:8000`

---

## 📁 Estrutura de Arquivos

```
imc/
├── index.html        # Estrutura semântica e acessível
├── style.css         # Estilização moderna, variáveis e temas
├── script.js         # Lógica de cálculo, persistência e interações
└── README.md         # Documentação do projeto
```

---

## 📄 Licença

Este projeto é de uso livre para fins educacionais e pessoais.

# imc
