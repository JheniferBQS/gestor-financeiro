
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Movimentacao } from '../movimentacao';
import { MovimentacaoApi } from '../movimentacao-api';
import { CurrencyPipe, DatePipe } from '@angular/common';


@Component({
  imports: [FormsModule, CurrencyPipe, DatePipe],
  selector: 'app-movimentacoes',
  styleUrl: './movimentacoes.css',
  templateUrl: './movimentacoes.html',
})
export class Movimentacoes implements OnInit {
  private api = inject(MovimentacaoApi);

  movimentacoes: Movimentacao[] = [];

  novaMovimentacao: Movimentacao = {
    tipo: 'entrada',
    descricao: '',
    categoria: '',
    valor: 0,
    data: new Date().toISOString().split('T')[0]
  };

  filtroTipo = 'todos';
  editandoId: string | null = null;

  ngOnInit() {
    this.listar();
  }

  listar() {
    this.api.listar().subscribe({
      next: (dados) => this.movimentacoes = dados,
      error: (erro) => console.error('Erro ao listar:', erro)
    });
  }

  adicionar(formulario: NgForm) {
    const requisicao = this.editandoId
      ? this.api.atualizar(this.editandoId, this.novaMovimentacao)
      : this.api.adicionar(this.novaMovimentacao);

    requisicao.subscribe({
      next: () => {
        this.listar();

        this.editandoId = null;

        formulario.resetForm({
          tipo: 'entrada',
          descricao: '',
          categoria: '',
          valor: 0,
          data: ''
        });
      },
      error: (erro) => console.error('Erro ao salvar:', erro)
    });
  }

  editar(movimentacao: Movimentacao) {
    this.editandoId = movimentacao._id!;
    this.novaMovimentacao = { ...movimentacao };
  }

  remover(id: string) {
    this.api.remover(id).subscribe({
      next: () => this.listar(),
      error: (erro) => console.error('Erro ao excluir:', erro)
    });
  }

  get receitas() {
    return this.movimentacoes
      .filter(m => m.tipo === 'entrada')
      .reduce((total, m) => total + m.valor, 0);
  }

  get despesas() {
    return this.movimentacoes
      .filter(m => m.tipo === 'saida')
      .reduce((total, m) => total + m.valor, 0);
  }

  get saldo() {
    return this.receitas - this.despesas;
  }

  get resumoCategorias() {
    return [
      {
        categoria: 'Receitas',
        valor: this.receitas,
        cor: '#2e9d50'
      },
      {
        categoria: 'Despesas',
        valor: this.despesas,
        cor: '#e05252'
      }
    ];
  }

  get graficoCategorias() {
    const total = this.resumoCategorias.reduce(
      (soma, item) => soma + item.valor, 0
    );

    if (total === 0) return '#eee3f8';

    let inicio = 0;

    const fatias = this.resumoCategorias.map(item => {
      const fim = inicio + (item.valor / total) * 100;
      const fatia = `${item.cor} ${inicio}% ${fim}%`;
      inicio = fim;
      return fatia;
    });

    return `conic-gradient(${fatias.join(', ')})`;
  }
}
