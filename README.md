# Folhetim

Plataforma de streaming de novelas - Projeto de avaliação da matéria Interação Humano Computador, etapa 2.

**Autores:** Mateus Vinicius F. Cambiaghi e Mariana Ferreira de Sousa Almeida
**Docente:** Vinicius Miranda Aires

---

## Para rodar na máquina:

1. Instale dependências obrigatórias: **fnm** | **Node.js ou mais novo** | **Git** | **Microsoft Visual Studio**:
   ```bash
   # Instalar fnm:
   winget install Schniz.fnm

   # Instalar Node 22:
   fnm install 22
   fnm  use 22
   
   # Verifique a versão do Node.js:
   node -v

   # Verificar a versão do npm:
   npm -v

   # Instalar Python e Microsoft Visual Studio:
   winget install Python.Python.3.12
   winget install Microsoft.VisualStudio.2022.BuildTools --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"

   # Confira -v Python e Visual Studio:
   python --version
   winget list "Visual Studio"
   ```
2. Caso o fnm use informe que o shell não esta configurado, no PowerShell crie um arquivo.txt:
   ```bash
   notepad $PROFILE

   #Adicione a linha ao arquivo e salve:
   fnm env --use-on-cd | Out-String | Invoke-Expression
   ```

3. Baixe o projeto e entre na pasta:
   ```bash
   git clone https://github.com/Oceannboy/Folhetim.git
   cd Folhetim
   
   # Depois:
   fnm use 22
   ```
<<<<<<< HEAD
4. Instale as dependências (Express e better-sqlite3):
=======
4. Instale as dependências, utilizar Express e better-sqlite3:
>>>>>>> 0e6544a7866c209a7ed66e2fba71322534aefcc1
   ```bash
   npm install
   ```
5. Inicie o servidor:
   ```bash
   npm start
   ```
6. O terminal mostra `Folhetim rodando em http://localhost:3000`. Abra esse endereço no navegador.

> O better-sqlite3 13 exige Node 22 ou superior.

Se o `npm install` der erro no better-sqlite3 em versão mais novas, use a versão 22:

```bash
fnm install 22
fnm use 22
```

Depois apague a pasta `node_modules` e rode `npm install` de novo.

### Para recriar o banco do zero

Como o banco é criado automaticamente na primeira execução. Caso você tenha alterado o `schema.sql` ou o `seed.sql`, apague o arquivo `banco/folhetim.db` e rode `npm start` de novo.

## Mudanças segunda etapa

Implementada tela de cadastro e perfil do usuário - Ícone do usuário com inicial, e sem conta conectada leva ao login e cadastro caso não houver.

Foi feita a integração com o SQLite, seguindo o fluxo da Tela - Fetch -> Rota - Express -> better-sqlite3 -> folhetim.db.

O conexao.js abre o folhetim.db para ativar as chaves estrangeiras e criar as tabelas com schema, caso a tabela "novelas" for = null é inserido os dados do seed como placeholder.

Update persistência de dados após primeiro cadastro do usuário, todo cadastro feito pelo usuário é salvo em banco/folhetim.db e continua pós reinicialização.

Cadastro por usuário -> Tabela "usuários" -> Rota - POST /api/usuarios/cadastro.

Confirmar assinatura por usuário -> Tabela "assinaturas" -> Rota  - POST /api/assinaturas

O schema.sql usa CREATE TABLE IF NOT EXISTS e o seed.sql só roda com o banco vazio, reiniciar nao apaga nem duplica cadastro.
Dados só somem após arquivo banco/folhetim.db for apagado.

O navegador irá guardar apenas id e nome do usuário, o cadastro é gravado no banco, e se recriado, é solicitado pelo navegador novo login.


## Conferir integração banco e cadastros salvos

Com o Servidor iniciado abra um dos endereços:
```bash
http://localhost:3000/api/novelas
http://localhost:3000/api/novelas/destaque
http://localhost:3000/api/novelas/1
http://localhost:3000/api/planos
```

Deve aparecer o JSON com os dados confirmando integração.

---

## Licença

MIT. Veja o arquivo `LICENSE`.
