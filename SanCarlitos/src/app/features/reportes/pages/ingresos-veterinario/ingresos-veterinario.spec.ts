import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IngresosVeterinario } from './ingresos-veterinario';

describe('IngresosVeterinario', () => {
  let component: IngresosVeterinario;
  let fixture: ComponentFixture<IngresosVeterinario>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IngresosVeterinario],
    }).compileComponents();

    fixture = TestBed.createComponent(IngresosVeterinario);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
