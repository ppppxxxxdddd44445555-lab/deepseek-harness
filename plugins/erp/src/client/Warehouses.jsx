import React from './react-localized.jsx';
import {InventoryPage} from './InventoryPage.jsx';
import {WarehouseCatalog,LocationsPage} from './WarehouseCatalog.jsx';
import {MovementPage} from './MovementPage.jsx';
export function WarehousesPage(props){if(props.module==='inventory')return <InventoryPage {...props}/>;if(['locations','location-detail'].includes(props.route))return <LocationsPage {...props}/>;if(['warehouses','warehouse-home','warehouse-detail','warehouse-ledger'].includes(props.route))return <WarehouseCatalog {...props}/>;return <MovementPage {...props}/>;}
