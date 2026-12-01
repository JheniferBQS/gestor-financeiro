
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Conectado ao MongoDB'))
    .catch(err => console.error('Erro na conexão:', err.message));

const movimentacaoSchema = new mongoose.Schema({
    tipo: { type: String, required: true, enum: ['entrada', 'saida'] },
    descricao: { type: String, required: true, trim: true },
    categoria: { type: String, required: true, trim: true },
    valor: { type: Number, required: true, min: 0.01 },
    data: { type: Date, default: Date.now }
}, {
    collection: 'Movimentacoes',
    timestamps: true
});

const Movimentacao = mongoose.model(
    'Movimentacao', movimentacaoSchema, 'Movimentacoes'
);

app.get('/', (req, res) => {
    res.json({ msg: 'API rodando' });
});

app.post('/movimentacoes', async (req, res) => {
    try {
        const movimentacao = await Movimentacao.create(req.body);
        res.status(201).json(movimentacao);
    } catch (error) {
        res.status(500).json({
            erro: 'Erro ao cadastrar movimentação'
        });
    }
});

app.get('/movimentacoes', async (req, res) => {
    try {
        const movimentacoes = await Movimentacao.find();
        res.json(movimentacoes);
    } catch (error) {
        res.status(500).json({
            erro: 'Erro ao listar movimentações'
        });
    }
});

app.put('/movimentacoes/:id', async (req, res) => {
    try {
        const movimentacao = await Movimentacao.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!movimentacao) {
            return res.status(404).json({
                erro: 'Movimentação não encontrada'
            });
        }

        res.json(movimentacao);

    } catch (error) {
        res.status(400).json({
            erro: error.message
        });
    }
});

app.delete('/movimentacoes/:id', async (req, res) => {
    try {
        const movimentacao = await Movimentacao.findByIdAndDelete(
            req.params.id
        );

        if (!movimentacao) {
            return res.status(404).json({
                erro: 'Movimentação não encontrada'
            });
        }

        res.json({
            mensagem: 'Movimentação removida com sucesso'
        });

    } catch (error) {
        res.status(500).json({
            erro: 'Erro ao remover movimentação'
        });
    }
});

app.get('/movimentacoes/:id', async (req, res) => {
    try {
        const movimentacao = await Movimentacao.findById(
            req.params.id
        );

        if (!movimentacao) {
            return res.status(404).json({
                erro: 'Movimentação não encontrada'
            });
        }

        res.json(movimentacao);

    } catch (error) {
        res.status(500).json({
            erro: 'Erro ao buscar movimentação'
        });
    }
});

app.listen(process.env.PORT, () => {
    console.log(
        `Servidor rodando em http://localhost:${process.env.PORT}`
    );
});
