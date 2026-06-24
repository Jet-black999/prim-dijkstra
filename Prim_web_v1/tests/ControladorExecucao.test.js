import test from "node:test";
import assert from "node:assert/strict";

import {
    ControladorExecucao,
    ESTADOS_EXECUCAO
} from "../frontend/js/controladores/ControladorExecucao.js";

const PASSOS = Object.freeze([
    Object.freeze({ indice: 0, tipo: "inicio" }),
    Object.freeze({ indice: 1, tipo: "meio" }),
    Object.freeze({ indice: 2, tipo: "resultado_final" })
]);

test("navega, reinicia e salta para o resultado", () => {
    const indices = [];
    const controlador = new ControladorExecucao({
        aoMudarPasso: (_passo, indice) => indices.push(indice)
    });

    controlador.iniciar(PASSOS, false);
    assert.equal(controlador.estado, ESTADOS_EXECUCAO.PAUSADA);
    assert.equal(controlador.indiceAtual, 0);
    assert.equal(controlador.estaBloqueandoEdicao(), true);

    controlador.proximo();
    assert.equal(controlador.indiceAtual, 1);
    controlador.anterior();
    assert.equal(controlador.indiceAtual, 0);
    controlador.proximo();
    controlador.reiniciar();
    assert.equal(controlador.indiceAtual, 0);
    controlador.irAoResultado();

    assert.equal(controlador.indiceAtual, 2);
    assert.equal(controlador.estado, ESTADOS_EXECUCAO.CONCLUIDA);
    assert.equal(controlador.estaBloqueandoEdicao(), false);
    assert.deepEqual(indices, [0, 1, 0, 1, 0, 2]);
});

test("inicia automaticamente e permite pausar", () => {
    const controlador = new ControladorExecucao();
    controlador.iniciar(PASSOS, true);

    assert.equal(controlador.estado, ESTADOS_EXECUCAO.REPRODUZINDO);
    controlador.pausar();
    assert.equal(controlador.estado, ESTADOS_EXECUCAO.PAUSADA);
    assert.equal(controlador.indiceAtual, 0);
});

test("valida passos e velocidade", () => {
    const controlador = new ControladorExecucao();

    assert.throws(() => controlador.iniciar([], false), /pelo menos um passo/);
    assert.throws(
        () => controlador.definirVelocidade("instantanea"),
        /Velocidade/
    );
    controlador.definirVelocidade("rapida");
    assert.equal(controlador.velocidade, "rapida");
});

test("limpar encerra a execucao e remove o historico", () => {
    const controlador = new ControladorExecucao();
    controlador.iniciar(PASSOS, false);
    controlador.limpar();

    assert.equal(controlador.estado, ESTADOS_EXECUCAO.INATIVA);
    assert.equal(controlador.passos.length, 0);
    assert.equal(controlador.indiceAtual, -1);
});
