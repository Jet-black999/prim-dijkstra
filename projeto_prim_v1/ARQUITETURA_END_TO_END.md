# Arquitetura End-to-End do Projeto Prim em C

## 1. Objetivo

Este projeto implementa, em C11, o algoritmo de Prim para encontrar uma arvore
geradora minima em um grafo ponderado, nao direcionado e conectado.

Em alguns materiais, essa implementacao aparece com o nome Prim-Dijkstra.
Neste projeto, esse nome significa Prim para arvore geradora minima. Nao se
trata do algoritmo de Dijkstra para caminhos minimos.

Os principais objetivos academicos sao demonstrar:

- `struct`;
- ponteiros;
- listas encadeadas;
- nos alocados individualmente;
- vetor dinamico de vertices;
- `malloc`, `calloc` e `free`;
- separacao entre interface e implementacao;
- algoritmo de Prim com busca linear;
- testes automatizados;
- validacao de memoria.

## 2. Fluxo completo da aplicacao

```text
Usuario inicia o programa
        |
main.c apresenta o menu
        |
criarGrafo() aloca a estrutura permanente
        |
adicionarAresta() cria os nos das listas
        |
imprimirGrafo() percorre as listas
        |
executarPrim() cria o estado temporario
        |
listas de adjacencia sao percorridas
        |
ResultadoPrim recebe pai, pesos e custo
        |
imprimirResultadoPrim() apresenta a AGM
        |
liberarResultadoPrim() libera o resultado
        |
liberarGrafo() libera todos os nos e o grafo
```

O programa possui duas entradas independentes:

```text
main.c    aplicacao interativa
testes.c  testes automatizados
```

Ambas utilizam as mesmas implementacoes de `grafo.c` e `prim.c`.

## 3. Organizacao dos arquivos

```text
projeto_prim_v1/
|-- grafo.h
|-- grafo.c
|-- prim.h
|-- prim.c
|-- main.c
|-- testes.c
|-- Makefile
`-- README.md
```

Responsabilidades:

| Arquivo | Responsabilidade |
|---|---|
| `grafo.h` | Estruturas permanentes e interface publica do grafo |
| `grafo.c` | Criacao, insercao, busca, impressao e liberacao do grafo |
| `prim.h` | Estrutura de resultado e interface publica do Prim |
| `prim.c` | Busca linear, algoritmo, passo a passo e liberacao do resultado |
| `main.c` | Entrada, menu e chamadas para as APIs |
| `testes.c` | Testes independentes com `assert` |
| `Makefile` | Compilacao, execucao, testes e analises |

Os arquivos `.h` definem o contrato publico. Os arquivos `.c` implementam esse
contrato.

## 4. Include guards

Os cabecalhos usam include guards:

```c
#ifndef GRAFO_H
#define GRAFO_H

/* declaracoes */

#endif
```

Eles impedem que o mesmo cabecalho seja processado mais de uma vez na mesma
unidade de compilacao.

Sem essa protecao, as estruturas poderiam ser declaradas repetidamente,
causando erros de compilacao.

## 5. Estruturas permanentes do grafo

As estruturas ficam em `grafo.h`.

### 5.1 NoAresta

```c
typedef struct NoAresta {
    int destino;
    int peso;
    struct NoAresta *proximo;
} NoAresta;
```

Cada objeto `NoAresta` representa uma entrada na lista de adjacencia.

Campos:

- `destino`: identificador do vertice vizinho;
- `peso`: peso da aresta;
- `proximo`: endereco do proximo no da lista.

O ponteiro possui o mesmo tipo da estrutura:

```c
struct NoAresta *proximo;
```

Isso permite criar uma estrutura recursiva encadeada:

```text
inicio
  |
  v
[destino 3] -> [destino 2] -> [destino 1] -> NULL
```

Cada no conhece apenas o proximo no. A lista termina quando `proximo` vale
`NULL`.

### 5.2 Vertice

```c
typedef struct Vertice {
    int id;
    NoAresta *inicio;
} Vertice;
```

Campos:

- `id`: identificador do vertice;
- `inicio`: ponteiro para o primeiro no de sua lista de adjacencia.

Um vertice sem vizinhos possui:

```c
inicio = NULL;
```

O vertice nao armazena `chave`, `pai` ou `naArvore`. Esses dados pertencem a uma
execucao do algoritmo, nao ao grafo permanente.

### 5.3 Grafo

```c
typedef struct Grafo {
    int quantidadeVertices;
    Vertice *vertices;
} Grafo;
```

Campos:

- `quantidadeVertices`: tamanho do grafo;
- `vertices`: endereco do vetor dinamico de vertices.

Representacao conceitual:

```text
Grafo
  |
  +-- quantidadeVertices = 5
  |
  +-- vertices
        |
        +-- [0] -> lista do vertice 0
        +-- [1] -> lista do vertice 1
        +-- [2] -> lista do vertice 2
        +-- [3] -> lista do vertice 3
        `-- [4] -> lista do vertice 4
```

O vetor de vertices e continuo na memoria. Os nos de cada lista podem estar em
enderecos separados, pois cada um e criado por uma chamada independente de
`malloc`.

## 6. Criacao do grafo

`criarGrafo()` recebe a quantidade de vertices.

Primeiro, valida:

```c
if (quantidadeVertices <= 0) {
    return NULL;
}
```

Depois aloca a estrutura principal:

```c
grafo = malloc(sizeof(*grafo));
```

Em seguida, aloca o vetor de vertices:

```c
grafo->vertices = calloc(
    (size_t)quantidadeVertices,
    sizeof(*grafo->vertices)
);
```

### Por que `malloc` para o grafo?

Existe apenas uma estrutura `Grafo`. Seus campos sao preenchidos
explicitamente logo depois da alocacao.

### Por que `calloc` para os vertices?

`calloc` reserva todo o vetor e inicializa seus bytes com zero. Mesmo assim, o
codigo define explicitamente:

```c
grafo->vertices[i].id = i;
grafo->vertices[i].inicio = NULL;
```

Isso deixa a intencao clara.

### Responsabilidade de liberacao

Quem recebe um `Grafo *` criado com sucesso deve chamar:

```c
liberarGrafo(grafo);
```

## 7. Criacao de um no

`criarNoAresta()` aloca um no:

```c
NoAresta *novoNo = malloc(sizeof(*novoNo));
```

Depois inicializa:

```c
novoNo->destino = destino;
novoNo->peso = peso;
novoNo->proximo = NULL;
```

O no ainda nao pertence a uma lista. A funcao interna de insercao e responsavel
por conectar esse no ao vertice de origem.

## 8. Insercao na lista encadeada

A funcao interna:

```c
static int adicionarArestaDirecionada(...);
```

e `static` porque somente `grafo.c` precisa conhece-la.

A insercao ocorre no inicio da lista:

```c
novoNo->proximo = grafo->vertices[origem].inicio;
grafo->vertices[origem].inicio = novoNo;
```

Antes:

```text
inicio -> A -> B -> NULL
```

Depois:

```text
inicio -> NOVO -> A -> B -> NULL
```

Essa operacao custa `O(1)`.

## 9. Aresta nao direcionada

Uma aresta:

```text
0 --(2)-- 1
```

e representada por dois nos:

```text
lista do vertice 0: destino 1, peso 2
lista do vertice 1: destino 0, peso 2
```

Fluxo:

```c
adicionarArestaDirecionada(grafo, origem, destino, peso);
adicionarArestaDirecionada(grafo, destino, origem, peso);
```

Isso permite que o algoritmo encontre a aresta partindo de qualquer uma das
extremidades.

### Falha parcial

Se o primeiro no for criado e o segundo falhar, a funcao remove o primeiro:

```c
removerArestaDirecionada(grafo, origem, destino);
```

Essa reversao evita deixar o grafo em um estado parcialmente direcionado.

## 10. Validacoes da insercao

`adicionarAresta()` valida:

- grafo nao nulo;
- origem dentro dos limites;
- destino dentro dos limites;
- origem diferente do destino.

Um vertice e valido quando:

```c
grafo != NULL
    && vertice >= 0
    && vertice < grafo->quantidadeVertices;
```

Lacos sao rejeitados:

```text
0 -> 0
```

## 11. Politica de arestas duplicadas

O projeto nao cria novos nos para uma aresta duplicada.

Se a aresta ja existe, seu peso e atualizado nos dois sentidos:

```text
0 -> 1
1 -> 0
```

A funcao `buscarAresta()` percorre a lista ate encontrar o destino.

Essa politica evita:

- multiplos nos representando a mesma conexao;
- divergencia de pesos entre os dois sentidos;
- ambiguidade durante o Prim.

## 12. Impressao da lista de adjacencia

`imprimirGrafo()` percorre o vetor de vertices.

Para cada vertice:

```c
NoAresta *atual = grafo->vertices[i].inicio;
```

Depois percorre a lista:

```c
while (atual != NULL) {
    printf(...);
    atual = atual->proximo;
}
```

Exemplo:

```text
Vertice 0:
-> [destino: 2 | peso: 3]
-> [destino: 1 | peso: 2]
-> NULL
```

## 13. Liberacao do grafo

`liberarGrafo()` precisa liberar a memoria na ordem inversa da estrutura.

Para cada vertice:

```c
NoAresta *atual = grafo->vertices[i].inicio;

while (atual != NULL) {
    NoAresta *proximo = atual->proximo;
    free(atual);
    atual = proximo;
}
```

O endereco do proximo no precisa ser salvo antes de `free(atual)`. Depois do
`free`, acessar `atual->proximo` seria uso de memoria ja liberada.

Depois dos nos:

```c
free(grafo->vertices);
free(grafo);
```

Ordem:

```text
nos das listas
      |
vetor de vertices
      |
estrutura Grafo
```

## 14. Estado temporario do Prim

O estado da execucao nao fica dentro de `Grafo`.

`executarPrim()` aloca:

```c
int *chave;
int *pai;
int *naArvore;
```

Significado:

- `chave[v]`: menor peso conhecido para conectar `v`;
- `pai[v]`: vertice responsavel por essa conexao;
- `naArvore[v]`: indica se `v` ja foi escolhido.

Essa separacao permite:

- executar o Prim varias vezes sobre o mesmo grafo;
- escolher raizes diferentes;
- manter a estrutura do grafo independente do algoritmo;
- evitar dados temporarios desatualizados.

## 15. ResultadoPrim

`prim.h` define:

```c
typedef struct ResultadoPrim {
    int quantidadeVertices;
    int *pai;
    int *pesoConexao;
    long long custoTotal;
    int conectado;
} ResultadoPrim;
```

Campos:

- `quantidadeVertices`: tamanho dos vetores;
- `pai[v]`: pai de `v` na arvore;
- `pesoConexao[v]`: peso usado para conectar `v`;
- `custoTotal`: soma das arestas da arvore;
- `conectado`: informa se existe uma unica arvore abrangendo o grafo.

O resultado possui sua propria memoria e continua valido depois que os vetores
temporarios do Prim forem liberados.

Quem recebe o resultado deve chamar:

```c
liberarResultadoPrim(resultado);
```

## 16. Criacao do resultado

`criarResultadoPrim()` aloca:

1. a estrutura `ResultadoPrim`;
2. o vetor `pai`;
3. o vetor `pesoConexao`.

Se uma alocacao falhar, as anteriores sao liberadas antes do retorno.

Exemplo:

```c
if (resultado->pesoConexao == NULL) {
    free(resultado->pai);
    free(resultado);
    return NULL;
}
```

## 17. Inicializacao do Prim

Os vetores sao inicializados:

```c
chave[i] = INT_MAX;
pai[i] = -1;
naArvore[i] = 0;
```

`INT_MAX` representa uma conexao ainda desconhecida.

Para a raiz:

```c
chave[verticeInicial] = 0;
```

A raiz possui:

```text
pai = -1
peso de conexao = 0
```

## 18. Busca linear da menor chave

`encontrarMenorChave()` percorre todos os vertices:

```c
for (i = 0; i < quantidadeVertices; i++) {
    if (!naArvore[i] && chave[i] < menorChave) {
        menorChave = chave[i];
        menorIndice = i;
    }
}
```

Ela retorna o indice do vertice fora da arvore com menor chave.

Nao foi utilizado heap nesta versao.

## 19. Iteracao principal

A cada iteracao:

1. encontra o vertice `u` de menor chave;
2. detecta desconexao, quando necessario;
3. marca `u` na arvore;
4. soma seu peso de conexao;
5. percorre a lista de adjacencia de `u`;
6. atualiza os vizinhos.

Marcacao:

```c
naArvore[u] = 1;
```

Soma:

```c
if (pai[u] != -1) {
    resultado->custoTotal += chave[u];
}
```

A raiz nao e somada porque possui `pai == -1`.

## 20. Atualizacao correta do Prim

Para cada aresta de `u` para `v`:

```c
if (!naArvore[v] && peso < chave[v]) {
    chave[v] = peso;
    pai[v] = u;
}
```

O Prim compara somente o peso da aresta que conecta o vizinho a arvore atual.

Ele nao usa:

```c
chave[u] + peso
```

Essa soma acumulada pertence ao algoritmo de Dijkstra para caminhos minimos.

## 21. Percurso das listas durante o Prim

O algoritmo acessa:

```c
aresta = grafo->vertices[u].inicio;
```

E percorre:

```c
while (aresta != NULL) {
    int v = aresta->destino;
    int peso = aresta->peso;

    /* atualizacao */

    aresta = aresta->proximo;
}
```

O algoritmo nao precisa conhecer como os nos foram alocados. Ele apenas segue os
ponteiros ate `NULL`.

## 22. Deteccao de grafo desconectado

Se nenhum vertice alcancavel puder ser selecionado:

```c
if (u == -1 || chave[u] == INT_MAX) {
    resultado->conectado = 0;
    break;
}
```

Isso significa que ainda existem vertices fora da arvore, mas nenhuma aresta
liga esses vertices ao componente iniciado pela raiz.

## 23. Persistencia do resultado

Ao terminar, o algoritmo copia:

```c
resultado->pai[i] = pai[i];
resultado->pesoConexao[i] = chave[i];
```

Depois libera os vetores temporarios:

```c
free(chave);
free(pai);
free(naArvore);
```

O resultado continua valido porque possui vetores proprios.

## 24. Reconstrucao da arvore

`imprimirResultadoPrim()` percorre todos os vertices.

Quando:

```c
resultado->pai[i] != -1
```

a aresta:

```text
pai[i] --(pesoConexao[i])-- i
```

pertence a arvore.

Para cinco vertices conectados, sao impressas quatro arestas.

## 25. Passo a passo

Quando `mostrarPassos` e diferente de zero, `executarPrim()` mostra:

- vertice selecionado;
- conexao usada;
- cada aresta analisada;
- alteracao de chave;
- alteracao de pai;
- estado completo dos vetores.

Exemplo:

```text
Vertice:       0       1       2       3       4
Chave:         0       2       1       4       2
Pai:          -1       0       1       1       3
Na arvore:   SIM     SIM     SIM     SIM     SIM
```

## 26. Menu interativo

`main.c` e uma camada de interface.

Ele nao implementa listas ou o algoritmo. Ele chama:

- `criarGrafo`;
- `adicionarAresta`;
- `imprimirGrafo`;
- `executarPrim`;
- `imprimirResultadoPrim`;
- funcoes de liberacao.

O menu permite:

```text
1. Criar grafo
2. Adicionar aresta
3. Imprimir lista
4. Executar Prim
5. Ativar ou ocultar o passo a passo
0. Sair
```

## 27. Validacao das entradas

As entradas sao lidas com:

```c
fgets();
```

E convertidas com:

```c
strtol();
```

Essa estrategia e mais controlavel do que usar `scanf("%d", ...)`.

Sao rejeitados:

- texto sem numero;
- texto adicional depois do numero;
- estouro do intervalo de `int`;
- linha excessivamente longa.

Quando a linha excede o buffer, `descartarRestanteDaLinha()` consome os
caracteres restantes ate `\n` ou `EOF`.

## 28. Substituicao segura do grafo

Ao criar um novo grafo:

```c
novoGrafo = criarGrafo(quantidadeVertices);
```

O grafo anterior so e liberado depois que a nova alocacao funciona:

```c
liberarGrafo(*grafo);
*grafo = novoGrafo;
```

Se a criacao falhar, o grafo anterior continua disponivel.

## 29. Ponteiro para ponteiro no menu

`criarNovoGrafo()` recebe:

```c
Grafo **grafo
```

Isso permite modificar o ponteiro armazenado em `main`.

```text
main possui:       Grafo *grafo
funcao recebe:     endereco de grafo
tipo recebido:     Grafo **
```

Sem o ponteiro duplo, a funcao alteraria apenas uma copia local do endereco.

## 30. Saida visual do terminal

As respostas sao separadas por:

```text
========== RESPOSTA ==========
resultado
==============================
```

Depois de cada operacao, `nanosleep()` cria uma pausa de 700 milissegundos antes
do menu reaparecer.

Essa pausa pertence somente a interface e nao interfere no algoritmo.

## 31. Pilha e memoria dinamica

Variaveis locais como:

```c
int i;
Grafo *grafo;
NoAresta *atual;
```

ficam normalmente na pilha.

Os objetos apontados por esses ponteiros sao criados dinamicamente:

```text
Grafo
vetor de Vertice
nos NoAresta
ResultadoPrim
vetores do resultado
vetores auxiliares
```

Memoria dinamica permanece alocada ate uma chamada de `free`.

## 32. Mapa de propriedade da memoria

| Memoria | Criada por | Liberada por |
|---|---|---|
| `Grafo` | `criarGrafo` | `liberarGrafo` |
| vetor `vertices` | `criarGrafo` | `liberarGrafo` |
| cada `NoAresta` | `criarNoAresta` | `liberarGrafo` |
| `ResultadoPrim` | `criarResultadoPrim` | `liberarResultadoPrim` |
| `resultado->pai` | `criarResultadoPrim` | `liberarResultadoPrim` |
| `resultado->pesoConexao` | `criarResultadoPrim` | `liberarResultadoPrim` |
| `chave` temporario | `executarPrim` | `executarPrim` |
| `pai` temporario | `executarPrim` | `executarPrim` |
| `naArvore` temporario | `executarPrim` | `executarPrim` |

## 33. Tratamento de erros de alocacao

Toda alocacao e validada.

Quando uma etapa falha:

1. uma mensagem e exibida;
2. a memoria ja criada e liberada;
3. `NULL` ou `0` e retornado;
4. o chamador nao usa o ponteiro invalido.

Exemplo dos vetores auxiliares:

```c
if (chave == NULL || pai == NULL || naArvore == NULL) {
    free(chave);
    free(pai);
    free(naArvore);
    liberarResultadoPrim(resultado);
    return NULL;
}
```

`free(NULL)` e valido em C, o que simplifica esse bloco.

## 34. Testes automatizados

`testes.c` usa:

```c
#include <assert.h>
```

Cada teste:

1. cria seu proprio grafo;
2. adiciona suas arestas;
3. executa o Prim;
4. valida o resultado;
5. libera o resultado;
6. libera o grafo.

Nao existe estado compartilhado entre os testes.

Casos:

1. grafo principal com custo 9;
2. grafo desconectado;
3. um vertice;
4. dois vertices;
5. peso zero;
6. peso negativo;
7. pesos iguais;
8. vertice inicial invalido;
9. aresta duplicada.

O teste de duplicata tambem verifica que continuam existindo apenas dois nos
direcionados.

## 35. Makefile

O Makefile automatiza comandos repetitivos do GCC.

Flags:

```text
-std=c11 -Wall -Wextra -Wpedantic
```

Alvos principais:

| Alvo | Funcao |
|---|---|
| `make` | Compila a aplicacao |
| `make run` | Executa o menu |
| `make test` | Compila e executa os testes |
| `make debug` | Compila a aplicacao com sanitizadores |
| `make run-debug` | Executa a aplicacao instrumentada |
| `make test-debug` | Executa os testes instrumentados |
| `make analyze` | Executa o analisador estatico do GCC |
| `make check` | Compila, testa e analisa |
| `make clean` | Remove arquivos gerados |

Arquivos objeto:

```text
main.o
grafo.o
prim.o
testes.o
```

O executavel principal e ligado com:

```text
main.o + grafo.o + prim.o
```

O executavel de testes e ligado com:

```text
testes.o + grafo.o + prim.o
```

Isso demonstra que a mesma implementacao e reutilizada pela interface e pelos
testes.

## 36. Sanitizadores e analise estatica

O alvo de depuracao utiliza:

```text
-g
-O0
-fsanitize=address,undefined,leak
-fno-omit-frame-pointer
```

Objetivos:

- detectar acesso fora dos limites;
- detectar uso depois de `free`;
- detectar comportamentos indefinidos;
- detectar vazamentos;
- produzir rastreamentos melhores.

O alvo `analyze` usa:

```text
-fanalyzer
```

Ele analisa estaticamente fluxos de memoria e ponteiros.

## 37. Bibliotecas utilizadas

### `stdio.h`

Fornece:

- `printf`;
- `fgets`;
- `getchar`.

### `stdlib.h`

Fornece:

- `malloc`;
- `calloc`;
- `free`;
- `strtol`.

### `limits.h`

Fornece:

- `INT_MAX`;
- `INT_MIN`.

### `ctype.h`

Fornece:

- `isspace`.

### `errno.h`

Fornece:

- `errno`;
- `ERANGE`.

### `time.h`

Fornece:

- `struct timespec`;
- `nanosleep`.

### `assert.h`

Fornece:

- `assert`.

## 38. Complexidade

Memoria da lista de adjacencia:

```text
O(V + E)
```

Cada aresta nao direcionada aparece duas vezes.

Busca linear:

```text
O(V)
```

Executada ate `V` vezes:

```text
O(V²)
```

Percurso das listas:

```text
O(E)
```

Complexidade total:

```text
O(V² + E)
```

Em grafos usuais, essa versao e apresentada como `O(V²)`.

Uma versao futura com heap minimo poderia atingir aproximadamente:

```text
O(E log V)
```

## 39. Exemplo completo

Arestas:

```text
0 - 1, peso 2
0 - 2, peso 3
1 - 2, peso 1
1 - 3, peso 4
2 - 3, peso 5
2 - 4, peso 6
3 - 4, peso 2
```

Uma arvore minima:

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

## 40. Execucao

```bash
cd "/home/lazyboy/programacao /Prim-Djisktra/projeto_prim_v1"
make
make run
```

Testes:

```bash
make test
```

Verificacao completa:

```bash
make check
```

Testes instrumentados:

```bash
make test-debug
```

## 41. Decisoes arquiteturais

### Lista de adjacencia

Foi escolhida para demonstrar nos e ponteiros e para ocupar `O(V + E)`, sem
matriz.

### Estado do Prim separado

Evita misturar dados permanentes do grafo com uma execucao temporaria.

### Resultado retornado

`executarPrim()` nao apenas imprime. Ele retorna uma estrutura reutilizavel e
testavel.

### Funcoes internas `static`

Reduzem a interface publica e deixam detalhes de implementacao confinados ao
arquivo correto.

### Entrada por `fgets` e `strtol`

Permite validar a linha inteira e tratar erros de conversao.

### Testes em executavel separado

Mantem o menu simples e permite executar verificacoes automaticamente.

## 42. Resumo das interacoes

```text
main.c
  |
  +--> grafo.h / grafo.c
  |      |
  |      +--> cria vetor de vertices
  |      +--> cria e conecta nos
  |      +--> imprime listas
  |      `--> libera o grafo
  |
  `--> prim.h / prim.c
         |
         +--> le listas do grafo
         +--> cria vetores temporarios
         +--> executa Prim
         +--> cria ResultadoPrim
         `--> libera o resultado

testes.c
  |
  +--> usa as mesmas APIs do grafo
  `--> usa a mesma implementacao do Prim
```

Essa separacao permite entender, testar e evoluir cada parte sem duplicar a
logica do algoritmo.
