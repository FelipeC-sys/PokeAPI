import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { Pokemon } from '../../models/pokemon.model';
import { PokemonService } from '../../services/pokemon.service';

const PAGE_SIZE = 20;

@Component({
  selector: 'app-pokemon-list',
  standalone: false,
  templateUrl: './pokemon-list.component.html',
  styleUrls: ['./pokemon-list.component.css'],
})
export class PokemonListComponent implements OnInit, OnDestroy {
  pokemons: Pokemon[] = [];
  loading = false;
  errorMessage: string | null = null;

  offset = 0;
  readonly pageSize = PAGE_SIZE;

  searchTerm = '';
  private searchSubject = new Subject<string>();
  private searchSubscription?: Subscription;

  constructor(private pokemonService: PokemonService) {}

  ngOnInit(): void {
    this.loadPage(this.offset);

    this.searchSubscription = this.searchSubject
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        switchMap((term) => {
          this.loading = true;
          this.errorMessage = null;

          if (!term.trim()) {
            return this.pokemonService.getPokemonList(this.pageSize, this.offset);
          }
          return this.pokemonService.getPokemonByName(term);
        })
      )
      .subscribe({
        next: (pokemons) => {
          this.pokemons = pokemons;
          this.loading = false;
        },
        error: (err: Error) => {
          this.errorMessage = err.message;
          this.pokemons = [];
          this.loading = false;
        },
      });
  }

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
  }

  onSearchChange(value: string): void {
    this.searchTerm = value;
    this.searchSubject.next(value);
  }

  loadPage(newOffset: number): void {
    this.offset = Math.max(0, newOffset);
    this.loading = true;
    this.errorMessage = null;

    this.pokemonService.getPokemonList(this.pageSize, this.offset).subscribe({
      next: (pokemons) => {
        this.pokemons = pokemons;
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.pokemons = [];
        this.loading = false;
      },
    });
  }

  nextPage(): void {
    this.loadPage(this.offset + this.pageSize);
  }

  previousPage(): void {
    this.loadPage(this.offset - this.pageSize);
  }

  retry(): void {
    this.loadPage(this.offset);
  }
}
