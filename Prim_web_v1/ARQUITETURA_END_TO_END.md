# Arquitetura End-to-End do Prim Web V1

## 1. Visao geral

O Prim Web V1 e uma aplicacao didatica implementada com:

- HTML5;
- CSS3;
- JavaScript ES6;
- modulos JavaScript;
- classes;
- SVG;
- Pointer Events;
- testes nativos do Node.js.

O projeto nao utiliza React, backend, WebAssembly ou bibliotecas externas.

O algoritmo denominado **Prim-Dijkstra** neste projeto e o algoritmo de Prim
para obtencao de uma arvore geradora minima. Ele nao e o algoritmo de Dijkstra
para caminhos minimos.

Fluxo principal:

```text
Usuario edita o grafo
        |
GrafoVisual armazena vertices e arestas
        |
PrimService chama executarPrim()
        |
Prim.js calcula a arvore e registra os passos
        |
ControladorExecucao percorre o historico
        |
ControladorAplicacao atualiza a interface
        |
RenderizadorGrafo desenha o estado no SVG
```

## 2. Organizacao dos arquivos

```text
Prim_web_v1/
|-- frontend/
|   |-- index.html
|   |-- css/
|   |   `-- style.css
|   `-- js/
|       |-- algoritmos/
|       |   `-- Prim.js
|       |-- modelos/
|       |   |-- Vertice.js
|       |   |-- Aresta.js
|       |   |-- GrafoVisual.js
|       |   `-- ResultadoPrim.js
|       |-- servicos/
|       |   `-- PrimService.js
|       |-- visualizacao/
|       |   `-- RenderizadorGrafo.js
|       |-- controladores/
|       |   |-- ControladorAplicacao.js
|       |   `-- ControladorExecucao.js
|       `-- app.js
|-- tests/
|   |-- Prim.test.js
|   |-- GrafoVisual.test.js
|   `-- ControladorExecucao.test.js
|-- Makefile
|-- package.json
`-- README.md
```

Cada camada possui uma responsabilidade especifica. O algoritmo nao manipula o
DOM, e o renderizador nao calcula a arvore minima.

## 3. Inicializacao da aplicacao

O navegador carrega `frontend/index.html`, que importa `frontend/js/app.js`
como modulo ES6.

O arquivo `app.js`:

1. procura os elementos da pagina;
2. cria uma instancia de `GrafoVisual`;
3. cria uma instancia de `PrimService`;
4. cria o `ControladorAplicacao`;
5. inicia os eventos e a renderizacao.

Representacao simplificada:

```javascript
const controlador = new ControladorAplicacao(
    new GrafoVisual(),
    new PrimService(),
    elementos
);

controlador.iniciar();
```

## 4. Modelo do grafo

### 4.1 Vertice

`Vertice.js` representa um vertice visual:

```javascript
{
    id,
    x,
    y,
    estado
}
```

As coordenadas pertencem ao SVG. O estado controla a aparencia durante edicao e
execucao:

```text
normal
selecionado
raiz
arvore
atual
```

O construtor valida:

- ID inteiro e nao negativo;
- coordenadas finitas.

### 4.2 Aresta

`Aresta.js` armazena:

```javascript
{
    id,
    origemId,
    destinoId,
    peso,
    estado
}
```

Estados possiveis:

```text
normal
selecionada
arvore
analisada
atualizada
rejeitada
```

O peso deve ser inteiro entre:

```text
-1.000.000 e 1.000.000
```

Pesos zero e negativos sao validos.

### 4.3 GrafoVisual

`GrafoVisual.js` armazena os elementos em mapas:

```javascript
this.vertices = new Map();
this.arestas = new Map();
```

Ele implementa:

- criacao e remocao de vertices;
- criacao, edicao e remocao de arestas;
- rejeicao de lacos;
- rejeicao de arestas duplicadas;
- remocao das arestas incidentes a um vertice removido;
- carregamento do grafo de exemplo;
- limpeza do grafo;
- limpeza dos estados visuais.

O limite de 100 vertices pertence somente a interface. O modulo do algoritmo
nao possui esse limite artificial.

## 5. Lista de adjacencia

Uma aresta visual e armazenada uma unica vez:

```text
0 --(2)-- 1
```

Antes da execucao, `paraListaAdjacencia()` cria as duas direcoes:

```text
lista[0] -> { destino: 1, peso: 2 }
lista[1] -> { destino: 0, peso: 2 }
```

Estrutura conceitual:

```javascript
Map<
    verticeId,
    Array<{
        arestaId,
        destinoId,
        peso
    }>
>
```

Os vizinhos sao ordenados por ID para tornar o resultado deterministico em
casos de empate.

## 6. Algoritmo Prim-Dijkstra

O algoritmo esta em `frontend/js/algoritmos/Prim.js`.

Ele utiliza:

```javascript
const chave = new Map();
const pai = new Map();
const naArvore = new Map();
```

Significado:

- `chave[v]`: menor peso conhecido para conectar `v` a arvore;
- `pai[v]`: vertice pelo qual `v` sera conectado;
- `naArvore[v]`: informa se `v` ja foi escolhido definitivamente.

### 6.1 Inicializacao

Para todos os vertices:

```text
chave[v] = Infinity
pai[v] = -1
naArvore[v] = false
```

Para a raiz:

```text
chave[raiz] = 0
```

### 6.2 Escolha do proximo vertice

`encontrarMenorChave()` percorre linearmente todos os vertices e escolhe o
vertice fora da arvore com menor chave.

O custo dessa busca e `O(V)`, e ela pode ocorrer `V` vezes.

### 6.3 Atualizacao correta

Para cada vizinho `v` do vertice atual `u`:

```javascript
if (!naArvore.get(v) && peso < chave.get(v)) {
    chave.set(v, peso);
    pai.set(v, u);
}
```

A comparacao considera somente o peso da aresta.

Nao existe:

```javascript
chave[u] + peso
```

Essa soma acumulada pertence ao algoritmo de Dijkstra para caminhos minimos.

### 6.4 Custo total

Quando um vertice entra definitivamente na arvore, o peso de sua conexao e
somado ao custo parcial.

A raiz nao soma peso.

Para um grafo conectado com `V` vertices, a arvore final possui:

```text
V - 1 arestas
```

### 6.5 Grafo desconectado

Se nenhum vertice fora da arvore possuir chave finita antes de todos serem
processados, o algoritmo retorna:

```javascript
{
    conectado: false,
    custoTotal: null,
    arestasArvore: []
}
```

A interface nao apresenta uma arvore parcial como resultado valido.

### 6.6 Complexidade

A busca linear custa `O(V)` e e repetida ate `V` vezes. A leitura das listas de
adjacencia soma `O(E)`.

Complexidade:

```text
O(V² + E)
```

Frequentemente apresentada como:

```text
O(V²)
```

## 7. Resultado do algoritmo

`ResultadoPrim.js` encapsula:

```javascript
{
    conectado,
    custoTotal,
    raizId,
    paisPorId,
    pesosPorId,
    arestasArvore,
    passos
}
```

O vetor conceitual de pais permite reconstruir a arvore:

```text
se pai[v] != -1:
    pai[v] --(pesoConexao[v])-- v
```

O resultado e congelado com `Object.freeze()` para impedir alteracoes
acidentais posteriores.

## 8. Historico didatico

O historico e criado pelo proprio algoritmo durante o calculo. Ele nao e
inferido posteriormente pela interface.

Tipos de evento:

```text
inicio
vertice_selecionado
vertice_confirmado
aresta_analisada
chave_atualizada
aresta_rejeitada
fim_iteracao
grafo_desconectado
resultado_final
```

Cada evento possui:

```javascript
{
    indice,
    tipo,
    descricao,
    snapshot,
    detalhes
}
```

O snapshot armazena:

```javascript
{
    estadoVertices,
    verticesNaArvore,
    arestasConfirmadas,
    custoParcial,
    verticeAtualId,
    arestaAtualId
}
```

Para cada vertice:

```javascript
{
    verticeId,
    chave,
    pai,
    naArvore
}
```

Todos os snapshots sao independentes e imutaveis. Isso permite retornar a um
passo anterior sem recalcular ou corromper o historico.

## 9. Servico do algoritmo

`PrimService.js` funciona como fachada:

```javascript
executar(grafo, verticeInicialId) {
    return executarPrim(grafo, verticeInicialId);
}
```

Essa separacao evita que o controlador da interface dependa diretamente da
funcao concreta do algoritmo.

Tambem facilita:

- testes;
- substituicao da implementacao;
- inclusao futura de configuracoes;
- comparacao com outros algoritmos.

## 10. Controle da reproducao

`ControladorExecucao.js` recebe a lista de passos e controla a navegacao.

Estados:

```text
inativa
reproduzindo
pausada
concluida
```

Dados internos:

```javascript
this.passos;
this.indiceAtual;
this.estado;
this.velocidade;
this.temporizador;
```

Velocidades:

```text
lenta   = 1500 ms
normal  = 900 ms
rapida  = 350 ms
```

Operacoes:

- iniciar automaticamente;
- reproduzir;
- pausar;
- avancar;
- retornar;
- reiniciar;
- saltar ao resultado;
- limpar a execucao.

Durante os estados `reproduzindo` e `pausada`, a edicao fica bloqueada. Isso
impede que o grafo seja modificado enquanto o historico representa uma versao
anterior dele.

Depois da conclusao, a edicao e liberada. Qualquer alteracao invalida o
resultado e o historico anteriores.

## 11. Controlador da aplicacao

`ControladorAplicacao.js` coordena:

- modelo;
- servico;
- execucao progressiva;
- renderizador;
- controles HTML;
- resultado final.

Ele nao implementa o algoritmo.

Responsabilidades principais:

1. receber eventos de clique e arraste;
2. validar entradas do usuario;
3. modificar `GrafoVisual`;
4. chamar `PrimService`;
5. iniciar `ControladorExecucao`;
6. aplicar o snapshot atual;
7. atualizar a tabela dos vetores;
8. atualizar o historico acumulado;
9. mostrar o resultado final.

Ao receber um passo, `aplicarSnapshot()` converte o estado logico em estado
visual:

```text
vertice atual
vertice raiz
vertice na arvore
aresta analisada
aresta atualizada
aresta rejeitada
aresta confirmada
```

## 12. Renderizacao SVG

`RenderizadorGrafo.js` cria elementos com:

```javascript
document.createElementNS()
```

Cada aresta possui:

- linha visivel;
- linha transparente mais larga para facilitar o clique;
- fundo do peso;
- texto do peso.

Cada vertice possui:

- circulo;
- texto com o ID;
- estado visual;
- suporte a arraste.

Pointer Events sao utilizados para mouse, caneta e toque.

Mover um vertice altera somente sua posicao visual. A estrutura logica e os
pesos nao mudam, portanto o algoritmo nao precisa ser executado novamente.

## 13. Interface e acompanhamento

`frontend/index.html` possui:

- barra de ferramentas;
- area SVG;
- configuracao do peso;
- selecao da raiz;
- execucao do algoritmo;
- controles de reproducao;
- tabela de `chave`, `pai` e `naArvore`;
- custo parcial;
- historico acumulado;
- resultado final.

A animacao no SVG e o historico textual consomem os mesmos eventos.

Isso garante que o usuario ainda consiga acompanhar o calculo caso:

- nao perceba uma mudanca visual;
- pause a execucao;
- retorne a um passo anterior;
- prefira analisar os dados textualmente.

## 14. Exemplo principal

Grafo:

```text
0 - 1, peso 2
0 - 2, peso 3
1 - 2, peso 1
1 - 3, peso 4
2 - 3, peso 5
2 - 4, peso 6
3 - 4, peso 2
```

Resultado:

```text
0 --(2)-- 1
1 --(1)-- 2
1 --(4)-- 3
3 --(2)-- 4
```

Custo:

```text
9
```

Essa execucao gera 45 eventos didaticos na configuracao atual.

## 15. Testes

Os testes utilizam `node:test` e `node:assert/strict`.

### Prim.test.js

Verifica:

- custo 9;
- `V - 1` arestas;
- grafo desconectado;
- um e dois vertices;
- peso zero;
- peso negativo;
- pesos iguais;
- vertice inicial invalido;
- IDs esparsos;
- diferenca entre Prim e Dijkstra;
- snapshots imutaveis;
- eventos esperados;
- atualizacao de chave.

### GrafoVisual.test.js

Verifica:

- vertices e arestas;
- lista de adjacencia;
- rejeicao de laco;
- rejeicao de duplicata;
- alteracao de peso;
- remocao de incidencias;
- limite de 100 vertices;
- exemplo e limpeza.

### ControladorExecucao.test.js

Verifica:

- inicio manual e automatico;
- pausa;
- avancar e retornar;
- reiniciar;
- ir ao resultado;
- validacao de velocidade;
- limpeza da execucao;
- bloqueio de edicao.

No total, existem 19 casos automatizados.

## 16. Execucao local

```bash
cd "/home/lazyboy/programacao /Prim-Djisktra/Prim_web_v1"
make test
make check
make serve
```

Endereco:

```text
http://localhost:8001
```

Outra porta:

```bash
make serve PORT=9000
```

## 17. Decisoes arquiteturais

### JavaScript puro

Foi escolhido porque a aplicacao possui uma unica tela, nao exige backend e
precisa de integracao direta entre modelo, algoritmo, SVG e historico.

React adicionaria dependencias, build e gerenciamento de estado sem resolver um
problema necessario nesta etapa.

### Historico produzido pelo algoritmo

O historico nao e montado pelo renderizador. Essa decisao garante:

- fidelidade ao calculo;
- testabilidade;
- reproducao deterministica;
- suporte a voltar passos;
- funcionamento do painel textual sem depender da animacao.

### Separacao entre estado logico e visual

O grafo armazena dados permanentes. Os snapshots armazenam o estado temporario
do Prim. O renderizador apenas traduz estados em SVG.

Essa separacao reduz acoplamento e evita implementar o algoritmo em mais de um
local.

## 18. Possiveis evolucoes

Melhorias futuras:

- legenda visual das cores;
- exibicao explicita de `peso < chave[v]`;
- cancelamento imediato da execucao;
- exportacao do grafo e do historico;
- persistencia com `localStorage`;
- navegacao completa por teclado;
- testes automatizados do DOM;
- agrupamento do historico por iteracao;
- comparacao didatica entre Prim e Dijkstra.

Essas evolucoes podem ser adicionadas sem modificar o nucleo do algoritmo.

## 19. Referencia detalhada dos modulos JavaScript

Esta secao complementa as explicacoes anteriores descrevendo especificamente o
papel de cada arquivo JavaScript, seus dados internos e seus metodos.

### 19.1 `app.js`

`app.js` e o ponto de composicao da aplicacao.

Ele nao implementa regras do grafo nem o algoritmo. Suas responsabilidades sao:

1. localizar os elementos HTML com `querySelector`;
2. reunir esses elementos em um unico objeto;
3. criar as dependencias principais;
4. injetar essas dependencias no controlador;
5. iniciar a aplicacao.

Dependencias criadas:

```javascript
new GrafoVisual()
new PrimService()
new ControladorAplicacao(...)
```

O objeto `elementos` evita que o controlador procure repetidamente os mesmos
elementos no DOM. Ele funciona como um registro das referencias da interface:

```javascript
{
    svg,
    botoesModo,
    botaoExecutar,
    campoPeso,
    verticeInicial,
    tabelaVetores,
    historicoExecucao,
    ...
}
```

Essa composicao manual substitui um framework ou container de injecao de
dependencias.

### 19.2 `Vertice.js`

`Vertice.js` exporta:

```javascript
ESTADOS_VERTICE
Vertice
```

`ESTADOS_VERTICE` e congelado com `Object.freeze()` para documentar os estados
visuais validos:

```text
normal
selecionado
raiz
arvore
atual
```

O construtor:

```javascript
new Vertice(id, x, y)
```

valida os argumentos e cria um objeto mutavel:

```javascript
{
    id,
    x,
    y,
    estado: "normal"
}
```

#### Implementacao do ID

O ID e um numero inteiro nao negativo. Ele representa a identidade logica e
visual do vertice.

O ID nao depende da posicao do vertice em um array. Isso permite remover um
vertice sem renumerar todos os demais.

Exemplo depois de uma remocao:

```text
vertices existentes: 0, 2, 3
```

Essa lacuna e valida para a versao JavaScript.

#### Implementacao das coordenadas

`x` e `y` sao numeros no sistema de coordenadas do `viewBox` do SVG.

Eles nao representam dados do algoritmo. Alterar as coordenadas muda somente a
posicao desenhada, sem alterar arestas, pesos ou o resultado do Prim.

#### Implementacao do estado

`estado` e uma propriedade visual mutavel. O CSS recebe esse valor como classe:

```html
<g class="vertice atual">
```

O algoritmo nao modifica diretamente essa propriedade. O
`ControladorAplicacao` interpreta o snapshot e escolhe o estado visual.

### 19.3 `Aresta.js`

`Aresta.js` exporta:

```javascript
PESO_MINIMO
PESO_MAXIMO
ESTADOS_ARESTA
Aresta
```

O construtor:

```javascript
new Aresta(id, origemId, destinoId, peso)
```

cria:

```javascript
{
    id,
    origemId,
    destinoId,
    peso,
    estado: "normal"
}
```

#### Como as extremidades foram implementadas

A aresta guarda os IDs dos vertices:

```javascript
this.origemId = origemId;
this.destinoId = destinoId;
```

Ela nao guarda referencias diretas aos objetos `Vertice`.

Essa decisao simplifica:

- busca de vertices no `Map`;
- remocao de incidencias;
- serializacao futura;
- comparacao de arestas;
- testes.

Embora existam os nomes `origemId` e `destinoId`, a aresta e nao direcionada.
Esses campos servem somente para armazenar as duas extremidades.

#### Validacao do peso

O metodo estatico:

```javascript
Aresta.validarPeso(peso)
```

centraliza as regras do peso. Ele e usado no construtor e na alteracao de uma
aresta existente.

Isso evita duplicar validacoes em `GrafoVisual`.

#### Estados visuais

```text
normal       estado comum
selecionada  escolhida pelo usuario
arvore       confirmada na AGM
analisada    sendo examinada
atualizada   melhorou chave e pai
rejeitada    nao foi utilizada naquele passo
```

O estado `rejeitada` nao significa que a aresta nunca podera entrar na arvore.
Ele descreve apenas a decisao tomada no evento atual.

### 19.4 `GrafoVisual.js`

`GrafoVisual` e o agregado principal do dominio visual.

Dados internos:

```javascript
this.vertices = new Map();
this.arestas = new Map();
this.proximoVerticeId = 0;
this.proximaArestaId = 0;
```

#### Por que `Map`

`Map` permite:

- buscar um elemento pelo ID;
- preservar a ordem de insercao;
- manter IDs esparsos;
- iterar diretamente sobre valores;
- remover sem reorganizar um array.

Os mapas possuem esta forma:

```javascript
Map<verticeId, Vertice>
Map<arestaId, Aresta>
```

Os objetos sao armazenados por referencia. Quando o controlador altera:

```javascript
vertice.x = novoX;
```

o objeto guardado no `Map` ja esta atualizado. Nao e necessario inseri-lo
novamente.

#### Geracao dos IDs

`proximoVerticeId` e `proximaArestaId` sao contadores monotonicos.

Ao adicionar:

```javascript
const vertice = new Vertice(this.proximoVerticeId, x, y);
this.proximoVerticeId++;
```

Um ID removido nao e reutilizado durante a vida daquele grafo.

Exemplo:

```text
criados: 0, 1, 2
removido: 1
proximo criado: 3
```

Somente `limpar()` reinicia os contadores em zero.

#### `adicionarVertice(x, y)`

1. verifica o limite de 100 vertices;
2. cria um `Vertice`;
3. registra o objeto no mapa;
4. incrementa o contador;
5. retorna o objeto criado.

O retorno permite que o controlador selecione imediatamente o novo vertice.

#### `obterVertice(id)`

Usa:

```javascript
this.vertices.get(id) ?? null
```

A API retorna `null`, em vez de `undefined`, quando o vertice nao existe. Isso
torna as verificacoes do restante do codigo explicitas.

#### `removerVertice(id)`

Antes de remover o vertice, percorre todas as arestas:

```javascript
for (const [arestaId, aresta] of this.arestas) {
    if (aresta.origemId === id || aresta.destinoId === id) {
        this.arestas.delete(arestaId);
    }
}
```

Assim, o modelo nunca mantem uma aresta apontando para um vertice inexistente.

Retorna:

```text
true   vertice removido
false  vertice inexistente
```

#### `adicionarAresta(origemId, destinoId, peso)`

1. confirma que as duas extremidades existem;
2. procura uma aresta equivalente;
3. rejeita duplicata;
4. delega as validacoes restantes ao construtor `Aresta`;
5. registra a aresta;
6. incrementa o contador;
7. retorna a nova aresta.

#### `obterArestaEntre(origemId, destinoId)`

Compara as duas possibilidades:

```text
origem -> destino
destino -> origem
```

Por isso:

```text
0-1 e equivalente a 1-0
```

O metodo e usado para:

- impedir duplicatas;
- encontrar a aresta indicada pelo vetor `pai`;
- reconstruir os destaques da arvore.

#### `alterarPesoAresta(id, novoPeso)`

Busca a aresta, valida o novo peso com `Aresta.validarPeso()` e modifica o
objeto existente.

Como o mapa guarda a referencia, a renderizacao seguinte ja utiliza o novo
valor.

#### `removerAresta(id)`

Delega a remocao ao `Map.delete()` e retorna o resultado booleano.

#### `limpar()`

Remove todos os vertices e arestas e reinicia os contadores:

```javascript
this.vertices.clear();
this.arestas.clear();
this.proximoVerticeId = 0;
this.proximaArestaId = 0;
```

#### `limparEstados()`

Nao remove dados. Apenas define todos os estados visuais como `normal`.

Esse metodo e chamado antes de:

- aplicar um snapshot;
- invalidar um resultado;
- selecionar outro elemento.

#### `carregarExemplo()`

Cria o exemplo academico com cinco vertices em coordenadas predefinidas e sete
arestas.

A funcao utiliza as mesmas APIs publicas usadas pelo usuario. Assim, o exemplo
tambem passa por todas as validacoes do modelo.

#### `paraListaAdjacencia()`

A lista de adjacencia nao e mantida permanentemente. Ela e uma projecao
temporaria do modelo criada no momento da execucao.

Passos:

1. cria uma lista vazia para cada vertice;
2. percorre cada aresta visual uma vez;
3. insere uma entrada em cada extremidade;
4. ordena os vizinhos;
5. congela cada lista.

Para:

```text
0 --(2)-- 1
```

sao criados:

```javascript
adjacencias.get(0) = [
    { arestaId, destinoId: 1, peso: 2 }
];

adjacencias.get(1) = [
    { arestaId, destinoId: 0, peso: 2 }
];
```

Essa projecao separa duas necessidades:

- o editor guarda uma unica aresta visual;
- o algoritmo percorre vizinhos nos dois sentidos.

### 19.5 `ResultadoPrim.js`

O construtor recebe um objeto nomeado para evitar dependencia da ordem dos
argumentos:

```javascript
new ResultadoPrim({
    conectado,
    custoTotal,
    raizId,
    paisPorId,
    pesosPorId,
    arestasArvore,
    passos
});
```

`arestasArvore` e `passos` sao copiados antes de serem congelados:

```javascript
Object.freeze([...arestasArvore])
Object.freeze([...passos])
```

Isso impede que alteracoes posteriores nos arrays originais mudem o resultado.

Os mapas `paisPorId` e `pesosPorId` sao estruturas independentes criadas no
final do algoritmo. Eles nao sao os mesmos mapas temporarios continuados por
outra execucao.

### 19.6 `Prim.js`

`Prim.js` possui funcoes internas e duas exportacoes publicas.

#### `congelarRegistro(registro)`

Cria uma copia rasa e congelada de um registro:

```javascript
Object.freeze({ ...registro })
```

E usada para os estados individuais dos vertices dentro dos snapshots.

#### `criarSnapshot(...)`

Transforma os mapas mutaveis do algoritmo em uma fotografia independente:

```javascript
estadoVertices
verticesNaArvore
arestasConfirmadas
custoParcial
verticeAtualId
arestaAtualId
```

Os mapas nao sao expostos diretamente. Seus valores sao copiados para arrays.
Isso e essencial porque `chave`, `pai` e `naArvore` continuam sendo modificados
nas iteracoes seguintes.

#### `criarEvento(...)`

Padroniza a estrutura de todos os eventos e congela:

- indice;
- tipo;
- descricao;
- snapshot;
- detalhes especificos.

#### `encontrarMenorChave(ids, chave, naArvore)`

Percorre os IDs ordenados e mantem:

```javascript
menorId
menorValor
```

A comparacao usa `<`, nao `<=`. Em empate, permanece o primeiro ID encontrado,
que e o menor ID devido a ordenacao previa.

#### `executarPrim(grafo, verticeInicialId)`

E a funcao principal.

Etapas internas:

1. valida o grafo e a raiz;
2. ordena os IDs;
3. cria a lista de adjacencia;
4. inicializa os mapas temporarios;
5. registra o evento inicial;
6. repete a busca linear;
7. confirma o vertice escolhido;
8. percorre os vizinhos;
9. registra atualizacoes ou rejeicoes;
10. detecta desconexao;
11. converte IDs de arestas confirmadas em objetos `Aresta`;
12. cria `ResultadoPrim`.

O callback local `registrar()` fecha sobre os mapas temporarios. A cada chamada,
ele cria um novo snapshot antes de adicionar o evento ao historico.

#### `formatarChave(valor)`

Converte:

```text
Infinity -> "INF"
numero   -> texto do numero
```

Essa funcao e exportada porque a tabela da interface precisa usar a mesma
representacao textual do algoritmo.

### 19.7 `PrimService.js`

`PrimService` possui apenas:

```javascript
executar(grafo, verticeInicialId)
```

Ele delega a `executarPrim()`.

Embora pequeno, o servico define uma fronteira arquitetural entre:

- controlador de interface;
- implementacao do algoritmo.

O controlador conhece o contrato `servico.executar()`, sem precisar importar
diretamente todas as funcoes internas de `Prim.js`.

### 19.8 `ControladorExecucao.js`

O controlador de execucao nao conhece o grafo ou o SVG. Ele trabalha apenas com
uma lista ordenada de passos.

Callbacks recebidos:

```javascript
aoMudarPasso(passo, indice, total)
aoMudarEstado(estado)
```

Isso permite que ele seja testado sem navegador.

#### `iniciar(passos, automatico)`

Valida o historico, posiciona no primeiro passo, notifica a interface e decide
entre:

```text
reproduzindo
pausada
```

#### `reproduzir()` e `pausar()`

Controlam o temporizador. Pausar sempre cancela o `setTimeout` pendente.

#### `alternarReproducao()`

Escolhe entre reproduzir e pausar conforme o estado atual.

#### `proximo()` e `anterior()`

Cancelam a reproducao automatica e alteram o indice manualmente. A navegacao
nunca ultrapassa os limites do array.

#### `reiniciar()`

Volta ao indice zero e permanece pausado para que o usuario analise novamente.

#### `irAoResultado()`

Posiciona no ultimo evento e define o estado como concluido.

#### `limpar()`

Cancela o temporizador, remove o historico e retorna ao estado `inativa`.

#### `definirVelocidade(velocidade)`

Valida a opcao. Se a execucao estiver ativa, cancela o temporizador atual e
agenda outro com o novo intervalo.

#### `estaBloqueandoEdicao()`

Retorna `true` durante:

```text
reproduzindo
pausada
```

Retorna `false` quando a execucao esta inativa ou concluida.

#### Metodos privados de temporizacao

`agendarProximo()` usa um `setTimeout` por vez. Quando ele dispara:

1. incrementa o indice;
2. notifica o passo;
3. agenda o seguinte.

`cancelarTemporizador()` garante que nao existam duas cadeias de reproducao
concorrentes.

### 19.9 `RenderizadorGrafo.js`

O renderizador recebe:

```javascript
svg
grafo
eventos
```

O objeto `eventos` contem callbacks fornecidos pelo controlador:

```javascript
aoClicarFundo
aoPressionarVertice
aoArrastarVertice
aoClicarAresta
```

Assim, o renderizador detecta a interacao, mas nao decide o que ela significa.

#### `criarElementoSvg(nome, atributos)`

Usa o namespace SVG correto:

```javascript
document.createElementNS(SVG_NS, nome)
```

Os atributos sao aplicados com `setAttribute`. Nenhum SVG e montado por
concatenacao de HTML.

#### `renderizar()`

Remove os elementos antigos:

```javascript
this.svg.replaceChildren();
```

Depois desenha:

1. todas as arestas;
2. todos os vertices.

Essa ordem mantem vertices e rotulos acima das linhas.

#### `obterPontoSvg(evento)`

Converte coordenadas de tela (`clientX`, `clientY`) para o sistema interno do
SVG usando:

```javascript
getScreenCTM().inverse()
```

Depois limita o ponto para manter o vertice dentro do `viewBox`.

#### Arraste com Pointer Events

No `pointerdown`, o renderizador registra o vertice e captura o ponteiro.

No `pointermove`, converte a coordenada e chama:

```javascript
aoArrastarVertice(verticeId, ponto)
```

No `pointerup` ou `pointercancel`, libera a captura e encerra o arraste.

#### `desenharAresta(aresta)`

Cria um grupo `<g>` com:

- linha visivel;
- linha transparente de clique;
- retangulo de fundo do peso;
- texto do peso.

A linha transparente possui largura maior. Isso facilita selecionar arestas
finas sem aumentar sua aparencia.

#### `atualizarGeometriaAresta(aresta)`

Busca os dois vertices pelo ID e calcula:

```javascript
meioX = (origem.x + destino.x) / 2
meioY = (origem.y + destino.y) / 2
```

Atualiza as linhas e centraliza o peso. A largura do fundo cresce conforme a
quantidade de caracteres do peso, incluindo sinal negativo.

#### `desenharVertice(vertice)`

Cria um grupo transformado:

```html
<g transform="translate(x y)">
```

Dentro dele existem:

- um circulo;
- um texto com o ID.

A classe CSS combina `vertice` com o estado atual do objeto.

### 19.10 `ControladorAplicacao.js`

E o modulo de coordenacao mais amplo. Ele recebe as dependencias pelo
construtor:

```javascript
grafo
servicoPrim
elementos
```

Tambem cria:

```javascript
ControladorExecucao
RenderizadorGrafo
```

#### Estado interno

```javascript
modo
verticeTemporarioId
verticeSelecionadoId
arestaSelecionadaId
ultimoResultado
```

`verticeTemporarioId` guarda a primeira extremidade durante a criacao de uma
aresta.

#### Registro dos eventos

`registrarEventos()` conecta botoes e campos HTML aos metodos do controlador.

Os callbacks do renderizador tambem sao redirecionados para metodos privados do
controlador.

#### Edicao do grafo

Os metodos de clique:

- verificam o modo atual;
- verificam bloqueio de edicao;
- chamam `GrafoVisual`;
- atualizam selecao e mensagens;
- invalidam execucoes antigas;
- solicitam nova renderizacao.

#### Criacao de aresta em dois cliques

No primeiro vertice:

```javascript
this.verticeTemporarioId = id;
```

No segundo:

```javascript
this.grafo.adicionarAresta(
    this.verticeTemporarioId,
    id,
    peso
);
```

Depois a selecao temporaria e limpa.

#### `executarPrim()`

1. valida que existem vertices;
2. le a raiz selecionada;
3. chama `PrimService`;
4. guarda `ultimoResultado`;
5. limpa selecoes temporarias;
6. inicia `ControladorExecucao` automaticamente.

O resultado completo e calculado antes da animacao. A reproducao apenas navega
pelos snapshots ja produzidos.

#### `aoMudarPasso(...)`

Para cada passo:

1. aplica o snapshot ao modelo visual;
2. atualiza contador e descricao;
3. mostra o custo parcial;
4. recria a tabela dos vetores;
5. recria o historico acumulado;
6. trata resultado final ou desconexao;
7. renderiza o SVG.

#### `aplicarSnapshot(passo)`

Primeiro normaliza todos os estados. Depois aplica:

- vertices ja inseridos;
- raiz;
- arestas confirmadas;
- aresta atual;
- vertice atual.

O tipo do evento define se a aresta atual sera mostrada como analisada,
atualizada ou rejeitada.

#### Tabela dos vetores

`renderizarTabelaVetores()` cria elementos DOM com `createElement`, sem usar
HTML concatenado.

Linhas:

```text
Vertice
Chave
Pai
Na arvore
```

#### Historico acumulado

`renderizarHistorico()` mostra somente os eventos do primeiro ate o indice
atual. O ultimo item recebe a classe `atual` e a lista acompanha a rolagem.

#### Invalidacao

Qualquer alteracao logica chama `invalidarResultado()`, que:

- limpa o controlador de execucao;
- remove o resultado;
- normaliza estados;
- limpa tabela, historico e custo.

#### Atualizacao dos controles

Os metodos finais sincronizam:

- lista de raizes;
- descricao da selecao;
- quantidade de vertices e arestas;
- botoes de edicao;
- botoes de reproducao;
- modo visual ativo.

Essa sincronizacao central evita deixar botoes habilitados em estados
incompativeis.

### 19.11 Relacao concreta entre vertices, arestas e algoritmo

Exemplo:

```javascript
const v0 = grafo.adicionarVertice(120, 120);
const v1 = grafo.adicionarVertice(120, 390);
const aresta = grafo.adicionarAresta(v0.id, v1.id, 2);
```

Estado permanente:

```text
vertices Map
0 -> Vertice { id: 0, x: 120, y: 120, estado: normal }
1 -> Vertice { id: 1, x: 120, y: 390, estado: normal }

arestas Map
0 -> Aresta {
    id: 0,
    origemId: 0,
    destinoId: 1,
    peso: 2,
    estado: normal
}
```

Projecao para o algoritmo:

```text
adjacencias Map
0 -> [{ arestaId: 0, destinoId: 1, peso: 2 }]
1 -> [{ arestaId: 0, destinoId: 0, peso: 2 }]
```

Estado temporario do Prim:

```text
chave
0 -> 0
1 -> 2

pai
0 -> -1
1 -> 0

naArvore
0 -> true
1 -> true
```

Resultado:

```text
arestasArvore -> [objeto Aresta de ID 0]
custoTotal    -> 2
```

Apresentacao:

```text
ControladorAplicacao define aresta.estado = "arvore"
RenderizadorGrafo produz <g class="aresta arvore">
CSS desenha a linha com a cor da AGM
```

Esse fluxo demonstra que:

- o modelo armazena identidade e dados;
- a lista de adjacencia adapta o modelo ao algoritmo;
- o Prim produz estado temporario e resultado;
- o controlador traduz o resultado;
- o renderizador apenas desenha.
