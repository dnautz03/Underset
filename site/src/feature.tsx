import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import FeaturePage from './FeaturePage'

// Which feature: <body data-feature="…"> in features/<slug>/index.html
const slug = document.body.dataset.feature ?? ''
const root = document.getElementById('root')!
const page = (
  <StrictMode>
    <FeaturePage slug={slug} />
  </StrictMode>
)

if (root.hasChildNodes()) hydrateRoot(root, page)
else createRoot(root).render(page)
