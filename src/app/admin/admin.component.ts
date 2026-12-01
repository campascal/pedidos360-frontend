
import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Producto } from '../api.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {

  @Input() autorizado = false;

  productoFormulario: Producto = {
    nombre: '',
    precio: 0,
    categoria: 'Decoración',
    descripcion: '',
    imagen: ''
  };

  productoEditandoId: number | null = null;
  guardandoProducto = false;
  mensajeAdmin = '';
  errorAdmin = '';

  productos: Producto[] | null = null;
  cargandoProductos = false;
  errorProductos = '';

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    if (this.autorizado) {
      this.consultarProductos();
    }
  }

  get listaProductosApi(): Producto[] {
    const respuesta: any = this.productos;

    if (Array.isArray(respuesta)) {
      return respuesta;
    }

    if (Array.isArray(respuesta?.productos)) {
      return respuesta.productos;
    }

    if (Array.isArray(respuesta?.content)) {
      return respuesta.content;
    }

    return [];
  }

  consultarProductos(): void {
    if (!this.autorizado) {
      return;
    }

    this.cargandoProductos = true;
    this.errorProductos = '';
    this.productos = null;

    this.apiService.obtenerProductos().subscribe({
      next: respuesta => {
        this.cargandoProductos = false;
        this.productos = respuesta;
      },
      error: error => {
        this.cargandoProductos = false;
        this.errorProductos = this.mensajeError(error);
      }
    });
  }

  guardarProductoAdmin(): void {
    if (!this.autorizado || this.guardandoProducto) {
      return;
    }

    const producto: Producto = {
      ...this.productoFormulario,
      nombre: this.productoFormulario.nombre.trim(),
      descripcion: this.productoFormulario.descripcion.trim(),
      imagen: this.productoFormulario.imagen.trim()
    };

    if (!producto.nombre || !producto.categoria || producto.precio <= 0) {
      this.errorAdmin = 'Completa el nombre, categoría y un precio válido.';
      return;
    }

    this.guardandoProducto = true;
    this.errorAdmin = '';
    this.mensajeAdmin = '';

    const solicitud = this.productoEditandoId === null
      ? this.apiService.agregarProducto(producto)
      : this.apiService.actualizarProducto(this.productoEditandoId, producto);

    solicitud.subscribe({
      next: () => {
        this.guardandoProducto = false;
        this.mensajeAdmin = 'Producto guardado correctamente.';
        this.cancelarEdicionAdmin();
        this.consultarProductos();
      },
      error: error => {
        this.guardandoProducto = false;
        this.errorAdmin = this.mensajeError(error);
      }
    });
  }

  editarProductoAdmin(producto: Producto): void {
    if (!this.autorizado || producto.id == null) {
      return;
    }

    this.productoEditandoId = producto.id;

    this.productoFormulario = {
      nombre: producto.nombre ?? '',
      precio: producto.precio ?? 0,
      categoria: producto.categoria ?? 'Decoración',
      descripcion: producto.descripcion ?? '',
      imagen: producto.imagen ?? ''
    };

    this.mensajeAdmin = '';
    this.errorAdmin = '';
  }

  eliminarProductoAdmin(id: number | undefined): void {
    if (!this.autorizado || id == null) {
      return;
    }

    if (!confirm('¿Deseas eliminar este producto?')) {
      return;
    }

    this.errorAdmin = '';
    this.mensajeAdmin = '';

    this.apiService.eliminarProductoAdmin(id).subscribe({
      next: () => {
        this.mensajeAdmin = 'Producto eliminado correctamente.';
        this.consultarProductos();
      },
      error: error => {
        this.errorAdmin = this.mensajeError(error);
      }
    });
  }

  cancelarEdicionAdmin(): void {
    this.productoEditandoId = null;

    this.productoFormulario = {
      nombre: '',
      precio: 0,
      categoria: 'Decoración',
      descripcion: '',
      imagen: ''
    };
  }

  mensajeError(error: any): string {
    if (error.status === 0) {
      return 'No se pudo conectar con el servidor. Revisa si el backend está activo o si hay un problema de CORS.';
    }

    if (error.status === 401) {
      return 'Tu sesión no fue autorizada (401). Revisa el token y la configuración de seguridad.';
    }

    if (error.status === 403) {
      return 'No tienes permiso para consultar esta información (403). Revisa los permisos de la API.';
    }

    if (error.status === 404) {
      return 'No se encontró el servicio solicitado (404). Revisa la ruta de API Gateway.';
    }

    if (error.status === 503) {
      return 'El servidor no está disponible (503). Revisa los servicios de AWS.';
    }

    return `No se pudo completar la consulta (HTTP ${error.status || 'desconocido'}).`;
  }
}
