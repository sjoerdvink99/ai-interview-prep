import catalog from 'virtual:catalog'
import { mount } from '@core/ui/mount'
import './styles.css'
import { Dashboard } from './pages/Dashboard'

void mount(catalog, <Dashboard />)
