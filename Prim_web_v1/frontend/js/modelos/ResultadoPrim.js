export class ResultadoPrim {
    constructor({
        conectado,
        custoTotal,
        raizId,
        paisPorId,
        pesosPorId,
        arestasArvore,
        passos
    }) {
        this.conectado = conectado;
        this.custoTotal = custoTotal;
        this.raizId = raizId;
        this.paisPorId = paisPorId;
        this.pesosPorId = pesosPorId;
        this.arestasArvore = Object.freeze([...arestasArvore]);
        this.passos = Object.freeze([...passos]);
        Object.freeze(this);
    }
}
