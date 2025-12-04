import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FooterComponent } from './footer';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('FooterComponent', () => {
  let component: FooterComponent;
  let fixture: ComponentFixture<FooterComponent>;
  let compiled: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterComponent, CommonModule, RouterModule.forRoot([])]
    }).compileComponents();

    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
    compiled = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('devrait créer le composant', () => {
    expect(component).toBeTruthy();
  });

  it('devrait initialiser currentYear avec l\'année actuelle', () => {
    const currentYear = new Date().getFullYear();
    expect(component.currentYear).toBe(currentYear);
  });

  describe('Template', () => {
    it('devrait afficher le nom de l\'application "PF Parking"', () => {
      const heading = compiled.querySelector('.footer-about h3');
      expect(heading?.textContent).toBe('PF Parking');
    });

    it('devrait afficher la description de l\'application', () => {
      const description = compiled.querySelector('.footer-about p');
      expect(description?.textContent).toBe('Solution de gestion de parking intelligente et simple.');
    });

    it('devrait afficher l\'icône de voiture', () => {
      const icon = compiled.querySelector('.footer-about i.fas.fa-car');
      expect(icon).toBeTruthy();
    });

    it('devrait afficher la section Contact', () => {
      const contactHeading = compiled.querySelector('.footer-contact h4');
      expect(contactHeading?.textContent).toBe('Contact');
    });

    it('devrait afficher l\'email de contact', () => {
      const email = compiled.querySelector('.footer-contact p');
      expect(email?.textContent).toContain('contact@pfparking.com');
    });

    it('devrait afficher l\'année actuelle dans le copyright', () => {
      const currentYear = new Date().getFullYear();
      const copyright = compiled.querySelector('.footer-bottom p');
      expect(copyright?.textContent).toContain(`© ${currentYear} PF Parking`);
    });

    it('devrait afficher "Tous droits réservés" dans le copyright', () => {
      const copyright = compiled.querySelector('.footer-bottom p');
      expect(copyright?.textContent).toContain('Tous droits réservés');
    });

    it('devrait contenir un séparateur horizontal (hr)', () => {
      const hr = compiled.querySelector('hr');
      expect(hr).toBeTruthy();
    });

    it('devrait avoir la structure de layout correcte avec container', () => {
      const container = compiled.querySelector('.container');
      expect(container).toBeTruthy();
    });

    it('devrait avoir les sections footer-top et footer-bottom', () => {
      const footerTop = compiled.querySelector('.footer-top');
      const footerBottom = compiled.querySelector('.footer-bottom');
      expect(footerTop).toBeTruthy();
      expect(footerBottom).toBeTruthy();
    });
  });

  describe('Interpolation de données', () => {
    it('devrait mettre à jour l\'année affichée quand currentYear change', () => {
      // Recréer le composant avec une nouvelle année
      component.currentYear = 2025;
      fixture.detectChanges();
      compiled = fixture.nativeElement;
      
      const copyright = compiled.querySelector('.footer-bottom p');
      expect(copyright?.textContent).toContain('2025');
    });

    it('devrait afficher correctement différentes années', () => {
      // Créer un nouveau fixture pour éviter NG0100
      const newFixture = TestBed.createComponent(FooterComponent);
      const newComponent = newFixture.componentInstance;
      const testYear = 2030;
      
      newComponent.currentYear = testYear;
      newFixture.detectChanges();
      
      const newCompiled = newFixture.nativeElement;
      const copyright = newCompiled.querySelector('.footer-bottom p');
      expect(copyright?.textContent).toContain(testYear.toString());
    });
  });

  describe('Accessibilité et structure', () => {
    it('devrait avoir un élément footer principal', () => {
      const footer = compiled.querySelector('footer');
      expect(footer).toBeTruthy();
    });

    it('devrait contenir tous les éléments essentiels', () => {
      expect(compiled.querySelector('.footer-about')).toBeTruthy();
      expect(compiled.querySelector('.footer-contact')).toBeTruthy();
      expect(compiled.querySelector('.footer-bottom')).toBeTruthy();
    });
  });
});