import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export type Language = 'en' | 'ar';

interface TranslationData {
  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private currentLanguageSubject = new BehaviorSubject<Language>('en');
  public currentLanguage$ = this.currentLanguageSubject.asObservable();
  private translations: { [key: string]: TranslationData } = {};
  private loadedLanguages: Set<string> = new Set();

  constructor(private http: HttpClient) {}

  get currentLanguage(): Language {
    return this.currentLanguageSubject.value;
  }

  setLanguage(language: Language): Observable<any> {
    if (!this.loadedLanguages.has(language)) {
      return this.loadTranslations(language).pipe(
        map(() => {
          this.currentLanguageSubject.next(language);
          this.updateDirection(language);
          return language;
        })
      );
    } else {
      this.currentLanguageSubject.next(language);
      this.updateDirection(language);
      return new Observable(observer => {
        observer.next(language);
        observer.complete();
      });
    }
  }

  private loadTranslations(language: Language): Observable<TranslationData> {
    return this.http.get<TranslationData>(`/assets/i18n/${language}.json`).pipe(
      map(translations => {
        this.translations[language] = translations;
        this.loadedLanguages.add(language);
        return translations;
      })
    );
  }

  private updateDirection(language: Language): void {
    // document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }

  translate(path: string): string {
    const language = this.currentLanguage;
    const translation = this.translations[language];
    
    if (!translation) {
      return path;
    }

    return this.getNestedTranslation(translation, path) || path;
  }

  private getNestedTranslation(obj: any, path: string): string {
    const keys = path.split('.');
    let current = obj;
    
    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        return '';
      }
    }
    
    return typeof current === 'string' ? current : '';
  }

  // Initialize with default language
  initLanguage(): Observable<any> {
    return this.setLanguage('en');
  }
}
