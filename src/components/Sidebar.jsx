// components/Sidebar.jsx
import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import logo from "../assets/LogoWhite.png";
import "./Sidebar.css";
import { logout } from "../config/auth";
import { useUser } from "../contexts/UserContext";
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';

// Iconos
import HomeIcon from '@mui/icons-material/Home';
import PeopleIcon from '@mui/icons-material/People';
import PaymentsIcon from '@mui/icons-material/Payments';
import DiamondIcon from '@mui/icons-material/Diamond';
import InventoryIcon from '@mui/icons-material/Inventory';
import StorefrontIcon from '@mui/icons-material/Storefront';
import BarChartIcon from '@mui/icons-material/BarChart';
import SettingsIcon from '@mui/icons-material/Settings';
import SecurityIcon from '@mui/icons-material/Security';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import InsightsIcon from '@mui/icons-material/Insights';

// Menús por defecto: SOLO los del plan Free (nunca mostrar todo si algo falla)
const DEFAULT_MENUS = [
  { path: '/home', icon: <HomeIcon />, text: 'Home' },
  { path: '/clientes', icon: <PeopleIcon />, text: 'Clientes' },
<<<<<<< HEAD
  { path: '/pagos', icon: <PaymentsIcon />, text: 'Pagos' },
  { path: '/empenos', icon: <DiamondIcon />, text: 'Empeños' },
  { path: '/tienda', icon: <StorefrontIcon />, text: 'Tienda en línea' },
  { path: '/inventario', icon: <InventoryIcon />, text: 'Inventario' },
  { path: '/reportes', icon: <BarChartIcon />, text: 'Reportes' },
  { path: '/roles', icon: <SecurityIcon />, text: 'Roles' },
  { path: '/permisos', icon: <VpnKeyIcon />, text: 'Permisos' },
  { path: '/configuracion', icon: <SettingsIcon />, text: 'Configuración' }
=======
  { path: '/empenos', icon: <DiamondIcon />, text: 'Empeños' }
>>>>>>> origin/main
];

// ✅ ORDEN CORRECTO DE LOS MÓDULOS
const ORDEN_MODULOS = [
  'home', 'clientes', 'pagos', 'empenos',
  'tienda', 'inventario',
  'reportes', 'roles', 'permisos', 'configuracion'
];

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);

  // ✅ AGREGADO #1: estado para colapsar
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navigate = useNavigate();

  let userContext;
  try {
    userContext = useUser();
  } catch (e) {
    userContext = { modules: DEFAULT_MENUS, loading: false, clearUserData: () => {} };
  }

  const { modules, loading, clearUserData } = userContext;

  // Obtener menús de forma segura
  const getMenus = () => {
    if (!modules || modules.length === 0) return DEFAULT_MENUS;

    if (modules[0]?.path) return modules;

    const map = {
      'home': { path: '/home', icon: <HomeIcon />, text: 'Home' },
      'dashboard': { path: '/home', icon: <HomeIcon />, text: 'Home' },
      'clientes': { path: '/clientes', icon: <PeopleIcon />, text: 'Clientes' },
      'pagos': { path: '/pagos', icon: <PaymentsIcon />, text: 'Pagos' },
      'empenos': { path: '/empenos', icon: <DiamondIcon />, text: 'Empeños' },
      'inventario': { path: '/inventario', icon: <InventoryIcon />, text: 'Inventario' },
      'tienda': { path: '/tienda', icon: <StorefrontIcon />, text: 'Tienda en línea' },
      'reportes': { path: '/reportes', icon: <BarChartIcon />, text: 'Reportes' },
      'roles': { path: '/roles', icon: <SecurityIcon />, text: 'Roles' },
      'permisos': { path: '/permisos', icon: <VpnKeyIcon />, text: 'Permisos' },
      'configuracion': { path: '/configuracion', icon: <SettingsIcon />, text: 'Configuración' }
    };

    const menus = modules.map(mod => {
      const name = typeof mod === 'string' ? mod : mod.modulo || mod.nombre || '';
      const normalized = String(name).toLowerCase().trim();
      return map[normalized] || { path: `/${normalized}`, icon: <HomeIcon />, text: name };
    });

    return menus.sort((a, b) => {
      const pathA = a.path.replace('/', '');
      const pathB = b.path.replace('/', '');
      const indexA = ORDEN_MODULOS.indexOf(pathA);
      const indexB = ORDEN_MODULOS.indexOf(pathB);

      if (indexA === -1 && indexB === -1) return 0;
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
    });
  };

  const metabaseItem = { path: '/metabase', icon: <InsightsIcon />, text: 'Dashboard' };
  const baseMenus = getMenus();

  // "Dashboard" (Metabase) solo se muestra si el plan incluye Reportes (Premium).
  // Se inserta justo después de "Reportes" y sin duplicarlo.
  const indiceReportes = baseMenus.findIndex(m => m.path === '/reportes');
  const yaTieneMetabase = baseMenus.some(m => m.path === '/metabase');

   // Metabase desactivado temporalmente
  const menuItems = getMenus();

  console.log('📋 Menús a renderizar:', menuItems.map(m => m.text));

  // ============================================
  // FUNCIONES DEL SIDEBAR
  // ============================================
  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  // ✅ AGREGADO #2: función para alternar colapso
  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  const handleLogout = async () => {
    // 1. Limpiar TODO el frontend primero (instantáneo)
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (clearUserData) clearUserData();

    // 2. Redirigir YA (el usuario ve la pantalla de login al instante)
    navigate("/login");

    // 3. Avisar al backend en segundo plano (si falla, no importa)
    try {
      await logout().catch(() => {});
    } catch (e) {
      // silencio
    }
  };

  // ============================================
  // RENDER - ESTADO DE CARGA
  // ============================================
  if (loading) {
    return (
      // ✅ AGREGADO #3: clase collapsed también en loading
      <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <img src={logo} alt="Logo" className="log-image" />
        </div>
        <div className="sidebar-loading">Cargando...</div>
      </div>
    );
  }

  // ============================================
  // RENDER - SIDEBAR COMPLETO
  // ============================================
  return (
    <>
      {!isOpen && (
        <button className="mobile-menu-btn" onClick={toggleSidebar}>
          <MenuIcon />
        </button>
      )}

      {isOpen && <div className="sidebar-overlay visible" onClick={closeSidebar}></div>}

      {/* ✅ AGREGADO #4: clase collapsed en el aside */}
      <aside className={`sidebar ${isOpen ? 'open' : ''} ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-log">
            <img src={logo} alt="Ophelia Logo" className="log-image" />
          </div>

          {/* ✅ AGREGADO #5: botón de colapsar */}
          <button className="collapse-btn" onClick={toggleCollapse}>
            <MenuIcon className="collapse-icon" />
          </button>

          <button className="close-btn" onClick={closeSidebar}>
            <CloseIcon />
          </button>
        </div>

        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              {item.icon}
              {/* ✅ AGREGADO #6: ocultar texto cuando colapsado */}
              {!isCollapsed && <span className="link-text">{item.text}</span>}
            </NavLink>
          ))}

          <NavLink to="#" className="sidebar-link cerrar-sesion" onClick={handleLogout}>
            <LogoutIcon />
            {/* ✅ AGREGADO #7: ocultar texto cuando colapsado */}
            {!isCollapsed && <span>Cerrar sesión</span>}
          </NavLink>
        </nav>

        {/* ✅ AGREGADO #8: ocultar footer cuando colapsado */}
        {!isCollapsed && (
          <div className="sidebar-footer">
            <p>Versión 2.0.0</p>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;