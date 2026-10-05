import app from '../src/app.js';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearDatabase } from './utils/clearDatabse.js';
import { MontadoraFactory } from './factories/montadoraFactory.js';

describe('CRUD de montadoras', () => {
    beforeEach(async () => {
        await MontadoraFactory.create('Toyota', 'Japão');
        await MontadoraFactory.create('Honda', 'Japão');
        await MontadoraFactory.create('Ford', 'USA');

        vi.clearAllMocks();
    });

    afterEach(async () => {
        await clearDatabase();

        vi.resetAllMocks();
    });

    it('Deve criar uma montadora com sucesso.', async () => {
        const response = await request(app).post('/montadoras').send({
            "nome": "Ferrari",
            "pais": "Itália"
        }
        );

        expect(response.status).toBe(201);
        expect(response.body.data).toHaveProperty('insertId');
    });

    it('Deve atualizar uma montadora com sucesso.', async () => {
        const response = await request(app).put('/montadoras?id=1').send({
            "nome": "Ferrari SA",
            "pais": "Itália"
        }
        );

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveProperty('insertId');
    });

    it('Deve deletar uma montadora com sucesso.', async () => {
        const response = await request(app).delete('/montadoras/1');

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveProperty('affectedRows');
    });

    it('Deve selecionar uma montadora com sucesso.', async () => {
        const response = await request(app).delete('/montadoras/1');

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveProperty('affectedRows');
    });
});