import 'katex/dist/katex.min.css'
import catalog from 'virtual:catalog/human-ai-interaction'
import { mount } from '@core/ui/mount'
import '@core/ui/course.css'
import './styles.css'
import { App } from './App'
import { COURSE } from './curriculum'

void mount({ [COURSE]: catalog }, <App />)
