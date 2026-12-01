import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Movimentacao } from './movimentacao';

@Injectable({
  providedIn: 'root'
})
export class MovimentacaoApi {
    private http = inject(HttpClient);

private apiUrl = 'http://localhost:3000/movimentacoes';
listar() {
  return this.http.get<Movimentacao[]>(this.apiUrl);
}

adicionar(movimentacao: Movimentacao) {
  return this.http.post<Movimentacao>(this.apiUrl, movimentacao);
}

remover(id: string) {
  return this.http.delete(`${this.apiUrl}/${id}`);
}

atualizar(id: string, movimentacao: Movimentacao) {
  return this.http.put<Movimentacao>(
    `${this.apiUrl}/${id}`,
    movimentacao
  );
}
}