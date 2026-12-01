export interface Movimentacao {
  _id?: string;
  tipo: 'entrada' | 'saida';
  descricao: string;
  categoria: string;
  valor: number;
  data: string;
}