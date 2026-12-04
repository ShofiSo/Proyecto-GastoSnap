
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Preferences } from '@capacitor/preferences';
import { Observable, from, switchMap, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private apiUrl = 'http://192.168.0.3:3000/api';

  constructor(private http: HttpClient) {}

  // REGISTRO
  registrar(datos: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/registro`, datos);
  }

  // LOGIN
  login(datos: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, datos);
  }

  // GUARDAR SESIÓN EN EL CELULAR
  async guardarSesion(token: string, usuario: any): Promise<void> {
    await Preferences.set({
      key: 'token',
      value: token
    });

    await Preferences.set({
      key: 'usuario',
      value: JSON.stringify(usuario)
    });
  }

  // OBTENER TOKEN Y ENVIARLO EN LA PETICIÓN
  private conToken<T>(peticion: (headers: HttpHeaders) => Observable<T>): Observable<T> {
    return from(Preferences.get({ key: 'token' })).pipe(
      switchMap(({ value }) => {
        if (!value) {
          return throwError(() => new Error('No hay una sesión activa. Inicia sesión nuevamente.'));
        }

        const headers = new HttpHeaders({
          Authorization: `Bearer ${value}`
        });

        return peticion(headers);
      })
    );
  }

  // GUARDAR GASTO
  guardarGasto(datos: any): Observable<any> {
    return this.conToken(headers =>
      this.http.post(`${this.apiUrl}/gastos`, datos, { headers })
    );
  }

  // CONSULTAR GASTOS
  obtenerGastos(): Observable<any> {
    return this.conToken(headers =>
      this.http.get(`${this.apiUrl}/gastos`, { headers })
    );
  }

  // ELIMINAR GASTO
  eliminarGasto(id: number): Observable<any> {
    return this.conToken(headers =>
      this.http.delete(`${this.apiUrl}/gastos/${id}`, { headers })
    );
  }

  // OBTENER USUARIO GUARDADO
  async obtenerUsuario(): Promise<any> {
    const { value } = await Preferences.get({ key: 'usuario' });
    return value ? JSON.parse(value) : null;
  }

  // CERRAR SESIÓN
  async cerrarSesion(): Promise<void> {
    await Preferences.remove({ key: 'token' });
    await Preferences.remove({ key: 'usuario' });
  }
}
