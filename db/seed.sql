-- Seed data matching https://proenergyafrica.co.za/

INSERT INTO projects (slug, title, category, status, location, capacity, summary, image_path, sort_order)
VALUES
  (
    'central-solar-katembe',
    'CSK - Central Solar Katembe — 150 MWp Solar PV + 80 MWh BESS',
    'Flagship Ongoing Project',
    'Feasibility Studies & Grid Impact Assessment (GIA) Phase',
    'Municipal District of KaTembe, Maputo Province, Mozambique',
    '150 MWp Solar PV + 80 MWh BESS',
    'Hybrid solar photovoltaic plant coupled with an 80 MWh Battery Energy Storage System (BESS), authorised by MIREME Despacho nº 78/2026 & EDM Ref. 308/DPSE/310/2026.',
    '/assets/csk-render-01-construction.webp',
    1
  ),
  (
    'vale-moatize-expansion-project-2',
    'Vale Moatize Coal Mine: Expansion 2',
    'Completed Project',
    'Completed',
    'Moatize, Tete Province, Mozambique',
    'Electrical Systems, Conveyors & Fire Protection',
    'Conveyor infrastructure, ABB automation panels, ABB VSD and MCC panels, overhead lines, and fire protection system installation and commissioning.',
    '/assets/vale2-conveyor.webp',
    2
  ),
  (
    'sasol-temane-psa-project',
    'Sasol Temane PSA Project',
    'Completed Project',
    'Completed',
    'Temane, Inhambane Province, Mozambique',
    'Oil & Gas Infrastructure',
    'Oil & Gas industrial infrastructure, process structures, and lifting operations at Sasol Temane.',
    '/assets/sasol-overview.webp',
    3
  ),
  (
    'vale-moatize-expansion-project-3',
    'Vale Moatize Coal Mine: Expansion 3',
    'Completed Project',
    'Completed',
    'Moatize, Tete Province, Mozambique',
    'Overhead Lines, E-Houses & Temporary BESS',
    'Supervision of low- and high-voltage installation for Siemens equipment with ABB automation panels, overhead lines, E-Houses, and temporary BESS for Siemens UPS.',
    '/assets/vale3-ehouses.webp',
    4
  )
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  status = EXCLUDED.status,
  location = EXCLUDED.location,
  capacity = EXCLUDED.capacity,
  summary = EXCLUDED.summary,
  image_path = EXCLUDED.image_path,
  sort_order = EXCLUDED.sort_order;

INSERT INTO services (slug, title, summary, detail_url, image_path, sort_order)
VALUES
  ('project-management', 'Project Management (PM)', 'Delivering end-to-end project planning, execution, and control for optimal performance.', '/services.html#pm', '/assets/svc-pm.webp', 1),
  ('epc', 'Engineering, Procurement & Construction (EPC)', 'Providing turnkey energy solutions with seamless integration from concept to completion.', '/engineering-procurement-construction.html', '/assets/svc-epc.webp', 2),
  ('hse-qms', 'HSE & QMS', 'Committed to the highest standards of safety, sustainability, and quality, we implement comprehensive HSE and QMS frameworks that ensure compliance with international regulations and best practices.', '/hse-qms.html', '/assets/svc-hse.webp', 3),
  ('energy-transition', 'Energy Transition | Renewable and Non-Renewable Energy', 'Supporting the shift towards clean, efficient, renewable and non-renewable energy solutions for a sustainable future, including: Mining, Oil & Gas, Wind Energy and Solar PV Energy', '/services.html#energy-transition', '/assets/svc-energy.webp', 4),
  ('asset-om', 'Asset and Operations & Maintenance (O&M)', 'Maximizing asset value with comprehensive Operations & Maintenance (O&M) strategies.', '/services.html#om', '/assets/svc-om.webp', 5),
  ('ohl-substations', 'Overhead Lines (OHL), Substations & E-Houses', 'Designing and implementing high-performance power transmission and distribution systems.', '/services.html#ohl', '/assets/svc-ohl.webp', 6),
  ('licensing-compliance', 'Licensing & Compliance', 'Navigating regulatory frameworks to ensure smooth project approvals and legal adherence.', '/services.html#licensing', '/assets/svc-license.webp', 7),
  ('esms-ifc-ps', 'ESMS, IFC PS, EIA, CNA & LRM and CDP & LRP', 'Aligning projects with IFC Performance Standards through: Environmental Impact Assessment (EIA), Community Needs Assessment (CNA), Livelihood Restoration Monitoring (LRM), Livelihood Restoration Plan (LRP), Community Development Plan (CDP)', '/central-solar-katembe.html#esms-instruments', '/assets/svc-esms.webp', 8),
  ('investors-lenders', 'Investor, Lender & Shareholders', 'Building strategic financial partnerships to drive energy innovation and sustainable growth.', '/central-solar-katembe.html#institutional-enquiries', '/assets/svc-investors.webp', 9)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  summary = EXCLUDED.summary,
  detail_url = EXCLUDED.detail_url,
  image_path = EXCLUDED.image_path,
  sort_order = EXCLUDED.sort_order;

INSERT INTO team_members (name, role, image_path, sort_order)
SELECT v.name, v.role, v.image_path, v.sort_order
FROM (VALUES
  ('Dr. Engrº. Dinis VILANCULOS, Ph.D', 'CEO | Managing Director | CSK Lead Project Developer', '/assets/team-dinis.webp', 1),
  ('Iva SITOE, MBA Fractional', 'CFO | Finance & Compliance | CSK Lead Project Finance', '/assets/team-iva.webp', 2),
  ('Dr. Neusa MACUACUA, LL.B', 'CSO | Legal and Sales Manager | CSK Project Legal and Logistics', '/assets/team-neusa.webp', 3),
  ('Engrº. Melchior NHATHAVE', 'Engineering Manager | CSK Lead Project Engineer', '/assets/team-melchior.webp', 4),
  ('Cristina MULIMA, Lic., OCAM', 'Financial, Payroll & HR Manager | CSK Project Financial, Payroll & HR', '/assets/team-cristina.webp', 5),
  ('Engrº. Marco Coscione', 'CSK Business Developer Associate', '/assets/team-marco.webp', 6),
  ('Engrº. Luis MASSANGO', 'Head of IT Directorate | CSK Lead IT Partners', '/assets/team-luis.webp', 7),
  ('Engrº. Leo MUALULE', 'IT Advisor | CSK IT Partner', '/assets/team-leo.webp', 8)
) AS v(name, role, image_path, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM team_members WHERE team_members.name = v.name);
