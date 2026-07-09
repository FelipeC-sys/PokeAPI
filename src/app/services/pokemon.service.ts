import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, forkJoin, of, throwError } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import {
  Pokemon,
  PokemonDetailResponse,
  PokemonListResponse,
} from '../models/pokemon.model';

const BASE_URL = 'https://pokeapi.co/api/v2/pokemon';

@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  constructor(private http: HttpClient) {}

  getPokemonList(limit: number, offset: number): Observable<Pokemon[]> {
    const url = `${BASE_URL}?limit=${limit}&offset=${offset}`;

    return this.http.get<PokemonListResponse>(url).pipe(
      switchMap((listResponse) => {
        if (listResponse.results.length === 0) {
          return of([] as PokemonDetailResponse[]);
        }
        const detailRequests = listResponse.results.map((item) =>
          this.http.get<PokemonDetailResponse>(item.url)
        );
        return forkJoin(detailRequests);
      }),
      map((details) => details.map((detail) => this.mapToPokemon(detail))),
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  }

  getPokemonByName(name: string): Observable<Pokemon[]> {
    const normalized = name.trim().toLowerCase();
    if (!normalized) {
      return of([]);
    }

    return this.http.get<PokemonDetailResponse>(`${BASE_URL}/${normalized}`).pipe(
      map((detail) => [this.mapToPokemon(detail)]),
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  }

  private mapToPokemon(detail: PokemonDetailResponse): Pokemon {
    return {
      id: detail.id,
      name: detail.name,
      imageUrl:
        detail.sprites.other['official-artwork'].front_default ??
        detail.sprites.front_default ??
        '',
      height: detail.height,
      weight: detail.weight,
      baseExperience: detail.base_experience,
      types: detail.types.map((t) => t.type.name),
      abilities: detail.abilities.map((a) => a.ability.name),
    };
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    const message =
      error.status === 404
        ? 'No se encontró ningún Pokémon con ese nombre o id.'
        : 'Ocurrió un error al consultar la PokéAPI. Intenta nuevamente.';
    return throwError(() => new Error(message));
  }
}