import { connection } from "../../src/configs/Database";

export class VeiculoFactory {
    z
    static async create(modelo, placa, ano, cor, valor, idMontadora, idCliente,) {
        const [result] = await connection.execute('INSERT INTO veiculos (modelo, placa, ano, cor, valor, idMontadora, idCliente) VALUES(?, ?, ?, ?, ?, ?, ?);', [modelo, placa, ano, cor, valor, idMontadora, idCliente,]);

        return { id: result.insertId, modelo, placa, ano, cor, valor, idMontadora, idCliente, };
    }
};