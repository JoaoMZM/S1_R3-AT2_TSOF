import app from '../src/app.js';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearDatabase } from './utils/clearDatabse.js';
import { MontadoraFactory } from './factories/MontadoraFactory.js';
import { ClienteFactory } from './factories/ClienteFactory.js';
import { VeiculoFactory } from './factories/VeiculoFactory.js';

const clienteValido = {
    nome: 'Florisvaldo Junior',
    cpf: '1234567800',
    cep: '13185880',
    numero: 123,
    complemento: 'Apenas um teste!',
};

const clienteAtualizado = {
    nome: 'Florisvaldo Antonio',
    cpf: '1234560800',
    cep: '13185881',
    numero: 1234,
    complemento: 'Apenas um teste!!!',
};

const montadoraValida = { nome: 'Ferrari', pais: 'Itália' };


const veiculoBase = {
    modelo: 'Palio',
    placa: 'eag-2356',
    ano: 2010,
    cor: 'Preto',
    valor: 20000.0,
};


describe('CRUD de clientes', () => {
    let clientes;

    beforeEach(async () => {
        clientes = [
            await ClienteFactory.create('Maria Silva', '11122233344', '13185880', 'Rua A', 'Centro', 'Cosmópolis', 'SP', 10, 'Casa'),
            await ClienteFactory.create('José Santos', '55566677788', '13185880', 'Rua B', 'Centro', 'Cosmópolis', 'SP', 20, 'Apto 2'),
            await ClienteFactory.create('Ana Souza', '99988877766', '13185880', 'Rua C', 'Centro', 'Cosmópolis', 'SP', 30, 'Fundos'),
        ];

        vi.clearAllMocks();
    });

    afterEach(async () => {
        await clearDatabase();

        vi.resetAllMocks();
    });

    it('Deve criar um cliente com sucesso.', async () => {
        const response = await request(app).post('/clientes').send(clienteValido);

        expect(response.status).toBe(201);
        expect(response.body.data).toHaveProperty('insertId');
    });

    it('Deve atualizar um cliente com sucesso.', async () => {
        const response = await request(app)
            .put(`/clientes?id=${clientes[0].id}`)
            .send(clienteAtualizado);

        expect(response.status).toBe(200);
    });

    it('Deve deletar um cliente com sucesso.', async () => {
        const response = await request(app).delete(`/clientes/${clientes[0].id}`);

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveProperty('affectedRows');
        expect(response.body.data.affectedRows).toBe(1);
    });

    it('Deve selecionar todos os clientes com sucesso.', async () => {
        const response = await request(app).get('/clientes');

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(3);
    });

    it('Não deve criar um cliente com CEP inválido.', async () => {
        const response = await request(app)
            .post('/clientes')
            .send({ ...clienteValido, cep: '11111111' });

        expect(response.status).toBe(500);
    });

    it('Não deve atualizar um cliente com CEP inválido.', async () => {
        const response = await request(app)
            .put(`/clientes?id=${clientes[0].id}`)
            .send({ ...clienteAtualizado, cep: '11111111' });

        expect(response.status).toBe(500);
    });

    it('Deve retornar 400 ao atualizar um cliente sem alterar nenhuma informação.', async () => {
        const id = clientes[0].id;

        const primeira = await request(app).put(`/clientes?id=${id}`).send(clienteAtualizado);
        expect(primeira.status).toBe(200);

        // segunda atualização envia exatamente os mesmos dados
        const segunda = await request(app).put(`/clientes?id=${id}`).send(clienteAtualizado);
        expect(segunda.status).toBe(400);
    });

    it.each([
        ['CT-016', 'nome inválido', { nome: '' }],
        ['CT-017', 'CPF inválido', { cpf: '' }],
        ['CT-017b', 'CEP nulo', { cep: '' }],
        ['CT-018', 'número inválido', { numero: '' }],
    ])('Não deve criar um cliente com dados inválidos (%s - %s).', async (_id, _descricao, campoInvalido) => {
        const response = await request(app)
            .post('/clientes')
            .send({ ...clienteValido, ...campoInvalido });

        expect(response.status).toBe(500);
    });
});

describe('CRUD de montadoras', () => {
    let montadoras;

    beforeEach(async () => {
        montadoras = [
            await MontadoraFactory.create('Toyota', 'Japão'),
            await MontadoraFactory.create('Honda', 'Japão'),
            await MontadoraFactory.create('Ford', 'USA'),
        ];

        vi.clearAllMocks();
    });

    afterEach(async () => {
        await clearDatabase();

        vi.resetAllMocks();
    });

    it('Deve criar uma montadora com sucesso.', async () => {
        const response = await request(app).post('/montadoras').send(montadoraValida);

        expect(response.status).toBe(201);
        expect(response.body.data).toHaveProperty('insertId');
    });

    it('Deve atualizar uma montadora com sucesso.', async () => {
        const response = await request(app)
            .put(`/montadoras?id=${montadoras[0].id}`)
            .send({ nome: 'Ferrari SA', pais: 'Itália' });

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveProperty('insertId');
    });

    it('Deve deletar uma montadora com sucesso.', async () => {
        const response = await request(app).delete(`/montadoras/${montadoras[0].id}`);

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveProperty('affectedRows');
        expect(response.body.data.affectedRows).toBe(1);
    });

    it('Deve selecionar todas as montadoras com sucesso.', async () => {
        const response = await request(app).get('/montadoras');

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(3);
    });

    it('Não deve criar uma montadora com nome inválido.', async () => {
        const response = await request(app)
            .post('/montadoras')
            .send({ ...montadoraValida, nome: '' });

        expect(response.status).toBe(500);
    });

    it('Não deve criar uma montadora com país inválido.', async () => {
        const response = await request(app)
            .post('/montadoras')
            .send({ ...montadoraValida, pais: '' });

        expect(response.status).toBe(500);
    });
});

describe('CRUD de veículos', () => {
    let montadora;
    let cliente;
    let veiculo;

    beforeEach(async () => {
        montadora = await MontadoraFactory.create('Fiat', 'Itália');
        cliente = await ClienteFactory.create('Maria Silva', '11122233344', '13185880', 'Rua A', 'Centro', 'Cosmópolis', 'SP', 10, 'Casa');
        veiculo = await VeiculoFactory.create('Uno', 'abc-1234', 2008, 'Branco', 15000.0, montadora.id, cliente.id);

        vi.clearAllMocks();
    });

    afterEach(async () => {
        await clearDatabase();

        vi.resetAllMocks();
    });

    const bodyVeiculo = (extra = {}) => ({
        idMontadora: montadora.id,
        idCliente: cliente.id,
        ...veiculoBase,
        ...extra,
    });

    it('Deve criar um veículo com sucesso.', async () => {
        const response = await request(app).post('/veiculos').send(bodyVeiculo());

        expect(response.status).toBe(201);
        expect(response.body.data).toHaveProperty('insertId');
    });

    it('Deve atualizar um veículo com sucesso.', async () => {
        const response = await request(app)
            .put(`/veiculos?id=${veiculo.id}`)
            .send(bodyVeiculo({
                modelo: 'Palio GT',
                placa: 'abc-2356',
                ano: 2009,
                cor: 'Prata',
                valor: 25000.0,
            }));

        expect(response.status).toBe(200);
    });

    it('Deve deletar um veículo com sucesso.', async () => {
        const response = await request(app).delete(`/veiculos/${veiculo.id}`);

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveProperty('affectedRows');
        expect(response.body.data.affectedRows).toBe(1);
    });

    it('Deve selecionar todos os veículos com sucesso.', async () => {
        const response = await request(app).get('/veiculos');

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);
    });

    it.each([
        ['CT-021', 'idMontadora inválido', { idMontadora: '' }],
        ['CT-022', 'idCliente inválido', { idCliente: '' }],
        ['CT-023', 'modelo inválido', { modelo: '' }],
        ['CT-024', 'placa inválida', { placa: '' }],
        ['CT-025', 'ano inválido', { ano: '' }],
        ['CT-026', 'cor inválida', { cor: '' }],
        ['CT-027', 'valor inválido', { valor: '' }],
    ])('Não deve criar um veículo com dados inválidos (%s - %s).', async (_id, _descricao, campoInvalido) => {
        const response = await request(app)
            .post('/veiculos')
            .send(bodyVeiculo(campoInvalido));

        expect(response.status).toBe(500);
    });
});