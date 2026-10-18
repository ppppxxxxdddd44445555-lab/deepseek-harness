import React from './react-localized.jsx';
import {OrdersPage} from './OrdersPage.jsx';import {FbaPage} from './FbaPage.jsx';
export function PlatformPage(props){return props.module==='orders'?<OrdersPage {...props}/>:<FbaPage {...props}/>;}
