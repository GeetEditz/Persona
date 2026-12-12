/** The Persona mark, traced from the supplied artwork. Keep in step with app/icon.svg. */
export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="272 250 734 734" aria-hidden="true">
      <path fill="#8162F8" d="M310 405C310 372 316 345 335 320C378 266 485 246 625 246C798 246 902 288 947 373C964 408 972 452 972 505C972 578 953 642 903 689C850 737 775 747 692 755C640 760 616 775 607 815C600 848 601 885 581 928C558 973 512 988 450 988C368 988 310 952 307 872C306 830 309 778 310 718Z"/>
      <g fill="#0B0910">
        <ellipse cx="553" cy="493" rx="36" ry="50"/>
        <ellipse cx="789" cy="489.500" rx="36" ry="50"/>
      </g>
      <g fill="none" stroke="#0B0910" strokeLinecap="round">
        <path strokeWidth="27" d="M723 414C750 390 789 373 828 390"/>
        <path strokeWidth="31" d="M626 591C662 601 700 594 732 568"/>
      </g>
    </svg>
  );
}
