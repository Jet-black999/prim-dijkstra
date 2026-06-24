import { executarPrim } from "../algoritmos/Prim.js";

export class PrimService {
    executar(grafo, verticeInicialId) {
        return executarPrim(grafo, verticeInicialId);
    }
}
