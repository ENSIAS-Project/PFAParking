import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { HeaderComponent } from './header';
import { AuthService } from '../../service/auth-service';
import { CommonModule } from '@angular/common';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let authService: AuthService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent, CommonModule],
      providers: [
        {
          provide: AuthService,
          useValue: {
            getCurrentUsername: vi.fn().mockReturnValue(''),
            logout: vi.fn()
          }
        },
        {
          provide: Router,
          useValue: {
            navigate: vi.fn()
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  describe('Initialisation', () => {
    it('devrait créer le composant', () => {
      expect(component).toBeTruthy();
    });

    it('devrait initialiser isMenuOpen à false', () => {
      expect(component.isMenuOpen).toBe(false);
    });

    it('devrait initialiser userName avec "Utilisateur"', () => {
      expect(component.userName).toBe('Utilisateur');
    });

    it('devrait initialiser userInitials avec "U"', () => {
      expect(component.userInitials).toBe('U');
    });
  });

  describe('loadUserInfo()', () => {
    it('devrait charger le username depuis le service AuthService', () => {
      vi.mocked(authService.getCurrentUsername).mockReturnValue('Jean Dupont');
      
      component.loadUserInfo();
      
      expect(authService.getCurrentUsername).toHaveBeenCalled();
      expect(component.userName).toBe('Jean Dupont');
    });

    it('devrait calculer les initiales correctement', () => {
      vi.mocked(authService.getCurrentUsername).mockReturnValue('Jean Dupont');
      
      component.loadUserInfo();
      
      expect(component.userInitials).toBe('JD');
    });

    it('devrait afficher "Utilisateur" si le username est vide', () => {
      vi.mocked(authService.getCurrentUsername).mockReturnValue('');
      
      component.loadUserInfo();
      
      expect(component.userName).toBe('Utilisateur');
      expect(component.userInitials).toBe('U');
    });

    it('devrait afficher "Utilisateur" si le username est null', () => {
      vi.mocked(authService.getCurrentUsername).mockReturnValue(null as any);
      
      component.loadUserInfo();
      
      expect(component.userName).toBe('Utilisateur');
      expect(component.userInitials).toBe('U');
    });

    it('devrait appeler loadUserInfo au ngOnInit', () => {
      const spy = vi.spyOn(component, 'loadUserInfo');
      vi.mocked(authService.getCurrentUsername).mockReturnValue('Ahmed');
      
      component.ngOnInit();
      
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('getInitials()', () => {
    it('devrait retourner les initiales correctes pour un nom simple', () => {
      const result = component.getInitials('Jean');
      expect(result).toBe('J');
    });

    it('devrait retourner les initiales correctes pour un nom complet', () => {
      const result = component.getInitials('Jean Dupont');
      expect(result).toBe('JD');
    });

    it('devrait retourner les initiales correctes pour 3 mots', () => {
      const result = component.getInitials('Jean Marie Dupont');
      expect(result).toBe('JM');
    });

    it('devrait gérer les noms avec majuscules et minuscules', () => {
      const result = component.getInitials('jean dupont');
      expect(result).toBe('JD');
    });

    it('devrait retourner une chaîne vide pour une entrée vide', () => {
      const result = component.getInitials('');
      expect(result).toBe('');
    });
  });

  describe('Menu Toggle', () => {
    it('devrait ouvrir le menu au premier clic', () => {
      component.isMenuOpen = false;
      
      component.toggleMenu();
      
      expect(component.isMenuOpen).toBe(true);
    });

    it('devrait fermer le menu au deuxième clic', () => {
      component.isMenuOpen = true;
      
      component.toggleMenu();
      
      expect(component.isMenuOpen).toBe(false);
    });

    it('devrait basculer le menu correctement', () => {
      component.isMenuOpen = false;
      component.toggleMenu();
      expect(component.isMenuOpen).toBe(true);
      
      component.toggleMenu();
      expect(component.isMenuOpen).toBe(false);
    });
  });

  describe('closeMenu()', () => {
    it('devrait fermer le menu', () => {
      component.isMenuOpen = true;
      
      component.closeMenu();
      
      expect(component.isMenuOpen).toBe(false);
    });

    it('devrait rester fermé si déjà fermé', () => {
      component.isMenuOpen = false;
      
      component.closeMenu();
      
      expect(component.isMenuOpen).toBe(false);
    });
  });

  describe('logout()', () => {
    it('devrait appeler authService.logout() quand confirmé', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      
      component.logout();
      
      expect(authService.logout).toHaveBeenCalled();
    });

    it('ne devrait pas appeler logout() si non confirmé', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(false);
      
      component.logout();
      
      expect(authService.logout).not.toHaveBeenCalled();
    });

    it('devrait afficher une confirmation avant déconnexion', () => {
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
      
      component.logout();
      
      expect(confirmSpy).toHaveBeenCalledWith('Êtes-vous sûr de vouloir vous déconnecter ?');
    });
  });

  describe('onDocumentClick()', () => {
    it('devrait fermer le menu au clic en dehors de la section profil', () => {
      component.isMenuOpen = true;
      const div = document.createElement('div');
      const event = new MouseEvent('click', { bubbles: true });
      Object.defineProperty(event, 'target', { value: div, enumerable: true });
      
      component.onDocumentClick(event as any);
      
      expect(component.isMenuOpen).toBe(false);
    });

    it('ne devrait pas fermer le menu au clic dans la section profil', () => {
      component.isMenuOpen = true;
      const profileSection = document.createElement('div');
      profileSection.classList.add('profile-section');
      document.body.appendChild(profileSection);
      
      const event = new MouseEvent('click', { bubbles: true });
      Object.defineProperty(event, 'target', { value: profileSection, enumerable: true });
      
      component.onDocumentClick(event as any);
      
      expect(component.isMenuOpen).toBe(true);
      document.body.removeChild(profileSection);
    });
  });

  describe('Intégration Template', () => {
    it('devrait afficher le nom d\'utilisateur dans le template', () => {
      vi.mocked(authService.getCurrentUsername).mockReturnValue('Jean Dupont');
      component.loadUserInfo();
      fixture.detectChanges();
      
      const userNameElement = fixture.nativeElement.querySelector('.user-info p');
      expect(userNameElement.textContent).toContain('Jean Dupont');
    });

    it('devrait afficher les initiales dans l\'avatar', () => {
      vi.mocked(authService.getCurrentUsername).mockReturnValue('Jean Dupont');
      component.loadUserInfo();
      fixture.detectChanges();
      
      const avatarButton = fixture.nativeElement.querySelector('.avatar-btn');
      expect(avatarButton.textContent).toContain('JD');
    });

    it('devrait afficher le menu avec la classe active quand ouvert', () => {
      component.isMenuOpen = true;
      fixture.detectChanges();
      
      const menu = fixture.nativeElement.querySelector('.dropdown-menu');
      expect(menu.classList.contains('active')).toBe(true);
    });

    it('ne devrait pas afficher le menu actif quand fermé', () => {
      component.isMenuOpen = false;
      fixture.detectChanges();
      
      const menu = fixture.nativeElement.querySelector('.dropdown-menu');
      expect(menu.classList.contains('active')).toBe(false);
    });

    it('devrait appeler toggleMenu au clic sur l\'avatar', () => {
      const spy = vi.spyOn(component, 'toggleMenu');
      fixture.detectChanges();
      
      const avatarButton = fixture.nativeElement.querySelector('.avatar-btn');
      avatarButton.click();
      
      expect(spy).toHaveBeenCalled();
    });

    it('devrait appeler logout au clic sur le bouton Déconnexion', () => {
      const spy = vi.spyOn(component, 'logout');
      fixture.detectChanges();
      
      const logoutButton = fixture.nativeElement.querySelector('.logout-btn');
      logoutButton.click();
      
      expect(spy).toHaveBeenCalled();
    });
  });
});