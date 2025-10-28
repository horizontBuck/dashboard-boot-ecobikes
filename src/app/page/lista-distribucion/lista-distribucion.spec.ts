import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListaDistribucion } from './lista-distribucion';

describe('ListaDistribucion', () => {
  let component: ListaDistribucion;
  let fixture: ComponentFixture<ListaDistribucion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListaDistribucion]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListaDistribucion);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
