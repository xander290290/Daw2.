import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InterpolationBinding } from './interpolation-binding';

describe('InterpolationBinding', () => {
  let component: InterpolationBinding;
  let fixture: ComponentFixture<InterpolationBinding>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InterpolationBinding],
    }).compileComponents();

    fixture = TestBed.createComponent(InterpolationBinding);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
