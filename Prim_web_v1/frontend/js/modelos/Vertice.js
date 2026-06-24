export const ESTADOS_VERTICE = Object.freeze([
    "normal",
    "selecionado",
    "raiz",
    "arvore",
    "atual"
]);

export class Vertice {
    constructor(id, x, y) {
        if (!Number.isInteger(id) || id < 0) {
            throw new TypeError("O ID do vertice deve ser um inteiro nao negativo.");
        }

        if (!Number.isFinite(x) || !Number.isFinite(y)) {
            throw new TypeError("As coordenadas do vertice devem ser finitas.");
        }

        this.id = id;
        this.x = x;
        this.y = y;
        this.estado = "normal";
    }
}
