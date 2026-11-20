import { TestBed } from '@angular/core/testing';
import { PropietariosService} from './propietarios';

describe('Propietarios', () => {
  let service: PropietariosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PropietariosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
