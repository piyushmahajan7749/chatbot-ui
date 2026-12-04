// Each prompt is an original research question inspired by the linked primary study.
const pub = (pmid, title) => ({ title, url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/` });
const papers = {
  silencing: pub(20430058, "DNA methylation contributes to loss in productivity of monoclonal antibody-producing CHO cell lines"),
  subclones: pub(29717549, "Antibody expression stability in CHO clonally derived cell lines and their subclones"),
  secretion: pub(30637508, "Secretion analysis of intracellular difficult-to-express IgG in CHO cells"),
  lactate: pub(30076878, "Comparative phenotypic analysis of CHO clones and culture media for lactate shift"),
  growth: {title:"Growth rate inhibition metrics correct for confounders in measuring sensitivity to cancer drugs", url:"https://doi.org/10.1038/nmeth.3853"},
  atp: pub(23691072, "A simple high-content cell cycle assay reveals frequent discrepancies between cell number and ATP and MTS proliferation assays"),
  death: pub(28601558, "Systematic quantification of population cell death kinetics in mammalian cells"),
  retina: pub(27151457, "Identification and correction of mechanisms underlying inherited blindness in human iPSC-derived optic cups"),
  sickle: pub(37730674, "Genetic reversal of the globin switch concurrently modulates both fetal and sickle hemoglobin and reduces red cell sickling"),
  heart: pub(36003954, "Full-length dystrophin deficiency leads to contractile and calcium transient defects in human engineered heart tissues"),
  viscosity: pub(16052543, "Reversible self-association increases the viscosity of a concentrated monoclonal antibody in aqueous solution"),
  fab: pub(27560842, "Charge-mediated Fab–Fc interactions in an IgG1 antibody induce reversible self-association, cluster formation, and elevated viscosity"),
  stability: pub(27210456, "A comparison of biophysical characterization techniques in predicting monoclonal antibody stability"),
  interface: pub(31055138, "Linking aggregation and interfacial properties in monoclonal antibody–surfactant formulations"),
  sec: pub(17080424, "Quantitation of antibody aggregates by size-exclusion chromatography, flow field-flow fractionation and sedimentation velocity"),
  contrast: pub(23463514, "How subvisible particles become invisible: relevance of the refractive index for protein particle analysis"),
  oil: pub(21948455, "Discrimination between silicone oil droplets and protein aggregates by microflow imaging"),
  sorbitol: pub(18425806, "Common excipients impair detection of protein aggregates during sedimentation velocity analytical ultracentrifugation")
};
const q = (text, source) => ({ text, paper: papers[source] });
export const domains = [
  {id:"cell_line_stability",label:"Cell line development",questions:[
    q("Our CHO clone loses antibody output over passage, but its transgene copy number stays stable. Does promoter methylation track the decline in heavy-chain mRNA?", "silencing"),
    q("In CHO cells making infliximab, does light-chain aggregation explain why so little intact IgG reaches the medium even though the cells contain both chains?", "secretion"),
    q("Do subclones from a single antibody-producing CHO cell diverge in productivity as their promoter methylation patterns diverge?", "subclones"),
    q("Two antibody-producing CHO clones grow in the same medium. Does one switch from releasing lactate to consuming it when glutamine runs low, while the other keeps releasing it?", "lactate")
  ]},
  {id:"assay_control_variability",label:"Assay development",questions:[
    q("Paclitaxel gives different IC50 values in two breast cancer cell lines. Does the sensitivity gap persist after accounting for how fast the untreated cells divide?", "growth"),
    q("After gemcitabine treatment, our ATP assay suggests more cells survived than direct nuclei counts do. Could the arrested cells contain more ATP per cell?", "atp"),
    q("Two compounds kill the same fraction of cells by the endpoint. Does one start killing sooner, while the other kills faster once death begins?", "death"),
    q("Two breast cancer cell lines have similar GR50 values for paclitaxel. At the strongest response, does one population stop growing while the other loses cells?", "growth")
  ]},
  {id:"gene_therapy_potency",label:"Gene therapy",questions:[
    q("After CEP290 splice correction in patient-derived retinal organoids, does recovery of full-length protein also restore protein trafficking through photoreceptor cilia?", "retina"),
    q("At the same total fetal hemoglobin level, does its distribution across individual red cells explain why some samples show less sickling at low oxygen?", "sickle"),
    q("Does the same CEP290 variant cause more cryptic exon inclusion in developing photoreceptors than in retinal pigment epithelium from the same patient?", "retina"),
    q("In engineered heart tissue lacking full-length dystrophin, does a slower calcium rise accompany weaker contractions relative to the matched control tissue?", "heart")
  ]},
  {id:"antibody_formulation",label:"Antibody formulation",questions:[
    q("Our concentrated IgG is viscous but looks mostly monomeric after dilution. Could reversible self-association explain the discrepancy?", "viscosity"),
    q("If salt lowers the viscosity of our IgG1, does the size of its reversible clusters fall as well, as expected for charge-driven Fab–Fc association?", "fab"),
    q("Across our antibody candidates, does the diffusion interaction parameter predict monomer loss during storage better than the first thermal unfolding temperature?", "stability"),
    q("Does a surfactant that changes antibody adsorption at the air–water interface also reduce the aggregates that appear after agitation?", "interface")
  ]},
  {id:"analytical_method_agreement",label:"Analytical methods",questions:[
    q("Size-exclusion chromatography reports little aggregate in our antibody sample. Does sedimentation velocity detect larger species that the column fails to recover?", "sec"),
    q("As a formulation’s refractive index approaches that of its protein particles, do light obscuration and flow imaging undercount the same particle sizes?", "contrast"),
    q("In a prefilled syringe, can particle shape in flow images distinguish silicone oil droplets from protein aggregates when their diameters overlap?", "oil"),
    q("Could a sorbitol gradient in sedimentation velocity measurements obscure a small antibody dimer population that is detectable in buffer alone?", "sorbitol")
  ]}
];
