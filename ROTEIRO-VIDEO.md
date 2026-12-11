# Roteiro do vídeo (cerca de 4 a 5 minutos)

Dica: grave a tela com o navegador na esquerda e o VS Code na direita. Fale com calma e use o seu nome no início.

## 1. Abertura (20 s)
"Olá, eu sou [seu nome]. Este é o trabalho Mão na Massa 2: um formulário React para cadastro de veículos no Sistema de Lavação. Vou mostrar a aplicação funcionando e depois os hooks no código."

## 2. Demonstração (1 min 30 s)
1. Mostre o botão **Salvar** desabilitado e a mensagem "Todos os campos são obrigatórios".
2. Digite uma placa incompleta (`ABC-12`): aparece o erro na hora.
3. Digite letras no campo Ano: elas são ignoradas. Digite `1500`: erro de intervalo.
4. Preencha tudo corretamente: o botão habilita e a mensagem muda para "Dados válidos".
5. Apague a cor: o botão volta a desabilitar.
6. Mostre a prévia da placa mudando conforme você digita (placa antiga vira cinza com hífen, Mercosul é branca com faixa azul).
7. Clique em **Salvar veículo**: abre a janela com a requisição POST (HTTP, fetch e curl) com o JSON. Comente que o `ano` vai como número e a placa sem hífen e em maiúsculas.

## 3. Código: useState (1 min)
Abra `src/App.jsx` e mostre os quatro `useState`:
- `veiculo`: valores dos campos.
- `erros`: mensagem de erro por campo.
- `podeSalvar`: controla o botão.
- `requisicao`: guarda a requisição gerada.

## 4. Código: onChange (1 min)
Mostre o `onChange={handleChange}` no `<input>` e a função `handleChange`: ela lê `name` e `value`, limpa a entrada, atualiza `veiculo` e chama `validarCampo`, que guarda o erro em `erros`. Explique que um único handler atende todos os campos porque usa o atributo `name`.

## 5. Código: useEffect (1 min 30 s)
Mostre o `useEffect` com `[veiculo, erros]` no array de dependências. Explique: "Sempre que os dados ou os erros mudam, o efeito verifica se todos os campos estão preenchidos e sem erro e chama `setPodeSalvar`. O botão usa `disabled={!podeSalvar}`. Mostre também o segundo `useEffect`, que abre a janela da requisição quando ela é gerada."

## 6. Publicação (30 s)
Mostre o repositório no GitHub e a aplicação publicada na Vercel. Encerre: "Obrigado!"
