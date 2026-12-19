type NavigationCallback = (screen: string, params?: any) => void;

class NavigationService {
  private navigationCallback: NavigationCallback | null = null;

  setNavigationCallback(callback: NavigationCallback): void {
    this.navigationCallback = callback;
  }

  navigate(screen: string, params?: any): void {
    if (this.navigationCallback) {
      this.navigationCallback(screen, params);
    } else {
      console.warn('Navigation callback not set');
    }
  }

  goBack(): void {
    if (this.navigationCallback) {
      this.navigationCallback('back');
    } else {
      console.warn('Navigation callback not set');
    }
  }

  resetToLogin(): void {
    if (this.navigationCallback) {
      this.navigationCallback('Login');
    } else {
      console.warn('Navigation callback not set');
    }
  }
}

export const navigationService = new NavigationService();
