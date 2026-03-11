$readmeContent = @'
# 🛡️ Controle de Estoque de EPI's v3.0

Aplicação moderna para gestão técnica de Equipamentos de Proteção Individual, desenvolvida para a disciplina de **Sistemas para Internet**. O projeto utiliza as tecnologias mais recentes do ecossistema React para garantir performance, segurança e uma experiência de usuário (UX) de alto nível.

## 🚀 Diferenciais Técnicos (Foco na Avaliação)

### 1. React 19 + Hook `use()`
Este projeto implementa o novo hook **`use()`** do React 19 para consumo de APIs. 
- **Suspense Integration:** A listagem de dados é envolvida em um componente `<Suspense>`, permitindo que a interface exiba um estado de carregamento elegante enquanto a Promise da API é resolvida.
- **Data Fetching:** Abordagem moderna que substitui o tradicional padrão `useEffect + useState` para leitura de dados.

### 2. API de Persistência Local
Desenvolvida utilizando **Next.js API Routes**, a aplicação possui um back-end funcional:
- **CRUD Completo:** Suporte aos métodos `GET` (leitura), `POST` (criação), `PUT` (edição) e `DELETE` (exclusão).
- **Banco de Dados JSON:** Persistência de dados em arquivo local `data.json`, garantindo que as informações não sejam perdidas ao atualizar a página.

### 3. Inteligência de Negócio e UX
- **Validação Automática:** O sistema calcula em tempo real se um EPI está **Válido** ou **Expirado**, comparando a data de validade com a data atual do sistema.
- **Tooltip Informativo (Pop-up):** Ao passar o mouse sobre o número do C.A., um popup técnico explica o significado do Certificado de Aprovação.
- **Dark Mode Nativo:** Interface adaptável para ambientes de baixa luminosidade, com transição suave de cores.
- **Design de Elite:** Uso de sombras suaves, cantos arredondados e gradientes modernos.

## 🛠️ Tecnologias Utilizadas

* **Framework:** Next.js 15 (App Router / Pages API)
* **Biblioteca:** React 19
* **Estilização:** Tailwind CSS
* **Persistência:** JSON Local API

## 📦 Como Rodar o Projeto

1. **Instale as dependências:**
   ```bash
   npm install