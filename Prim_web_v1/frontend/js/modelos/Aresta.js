export const PESO_MINIMO = -1000000;
export const PESO_MAXIMO = 1000000;

export const ESTADOS_ARESTA = Object.freeze([
    "normal",
    "selecionada",
    "arvore",
    "analisada",
    "atualizada",
    "rejeitada"
]);

export class Aresta {
    constructor(id, origemId, destinoId, peso) {
        if (!Number.isInteger(id) || id < 0) {
            throw new TypeError("O ID da aresta deve ser um inteiro nao negativo.");
        }

        if (!Number.isInteger(origemId) || !Number.isInteger(destinoId)) {
            throw new TypeError("Os IDs dos vertices devem ser inteiros.");
        }

        if (origemId === destinoId) {
            throw new RangeError("Lacos nao sao permitidos.");
        }

        Aresta.validarPeso(peso);

        this.id = id;
        this.origemId = origemId;
        this.destinoId = destinoId;
        this.peso = peso;
        this.estado = "normal";
    }

    static validarPeso(peso) {
        if (!Number.isInteger(peso)) {
            throw new TypeError("O peso deve ser um numero inteiro.");
        }

        if (peso < PESO_MINIMO || peso > PESO_MAXIMO) {
            throw new RangeError(
                `O peso deve estar entre ${PESO_MINIMO} e ${PESO_MAXIMO}.`
            );
        }
    }
}
