
import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable } from 'rxjs'

export interface NuevoPedido {
  producto: string
  cantidad: number
  total: number
}

export interface Producto {
  id?: number
  nombre: string
  precio: number
  categoria: string
  descripcion: string
  imagen: string
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private clientesUrl = 'https://5q7f13rcmc.execute-api.us-east-1.amazonaws.com'

  private apiUrl = 'https://5q7f13rcmc.execute-api.us-east-1.amazonaws.com'

  constructor(private http: HttpClient) {}

  registrarCliente(nombre: string, correo: string, password: string): Observable<any> {
    return this.http.post(`${this.clientesUrl}/api/auth/registro`, {nombre, correo, password})
  }

  loginCliente(correo: string, password: string): Observable<{token:string;nombre:string;rol:string}> {
    return this.http.post<{token:string;nombre:string;rol:string}>(`${this.clientesUrl}/api/auth/login`, {correo, password})
  }

  obtenerPedidosCliente(token: string): Observable<any> {
    return this.http.get(`${this.clientesUrl}/api/cliente/pedidos`, {headers:{Authorization:`Bearer ${token}`}})
  }

  crearPedidoCliente(productoId: number, cantidad: number, token: string): Observable<any> {
    return this.http.post(`${this.clientesUrl}/api/cliente/pedidos`, {productoId,cantidad}, {headers:{Authorization:`Bearer ${token}`}})
  }

  crearCompraCliente(items: { productoId: number; cantidad: number }[], token: string): Observable<any> {
    return this.http.post(`${this.clientesUrl}/api/cliente/pedidos`, { items }, { headers: { Authorization: `Bearer ${token}` } })
  }

  obtenerComprasAdmin(token: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.clientesUrl}/api/admin/pedidos`, { headers: { Authorization: `Bearer ${token}` } })
  }

  obtenerUsuariosAdmin(token: string): Observable<{id:number;nombre:string;correo:string;rol:string}[]> {
    return this.http.get<{id:number;nombre:string;correo:string;rol:string}[]>(`${this.clientesUrl}/api/admin/usuarios`, {headers:{Authorization:`Bearer ${token}`}})
  }

  obtenerDatos(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/api/pedidos`
    )
  }

  obtenerProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(
      `${this.apiUrl}/api/productos`
    )
  }

  crearPedido(pedido: NuevoPedido): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/api/pedidos`,
      pedido
    )
  }

  agregarProducto(producto: Producto): Observable<Producto> {
    return this.http.post<Producto>(
      `${this.apiUrl}/api/productos`,
      producto
    )
  }

  actualizarProducto(id: number, producto: Producto): Observable<Producto> {
    return this.http.put<Producto>(
      `${this.apiUrl}/api/productos/${id}`,
      producto
    )
  }

  eliminarProductoAdmin(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/api/productos/${id}`
    )
  }
}
