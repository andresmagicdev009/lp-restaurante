"use client"

import { Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLanguage } from "@/context/LanguageContext"

export function LanguageDropdown() {

  const { lang, setLang } = useLanguage()


  return (
    <DropdownMenu>
        <DropdownMenuTrigger aria-label={`Cambiar idioma (actual: ${lang.toUpperCase()})`}>
            <Button variant="ghost" className="  bg-transparent! text-[rgba(245,220,160,0.8)]! hover:bg-[rgba(245,220,160,0.08)]! hover:text-[rgba(245,220,160,1)]! hover:border-[rgba(245,220,160,0.5)]! p-0! h-13! w-13!">
                <Globe className="h-7.5 w-7.5" strokeWidth={1.75} aria-hidden="true" />
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={14} className="min-w-28! bg-[#1a0f07]! border! border-[rgba(201,150,63,0.2)]! rounded-md! shadow-xl! p-2! ring-0!">
            <DropdownMenuItem onClick={() => setLang("es")} className={`${lang === "es" ? "text-[rgba(245,220,160,1)]! bg-[rgba(245,220,160,0.06)]!" : "text-[rgba(245,220,160,0.7)]!"}  hover:text-[rgba(245,220,160,1)]! focus:bg-[rgba(245,220,160,0.06)]! focus:text-[rgba(245,220,160,1)]! cursor-pointer! text-sm! px-3! py-1.5! rounded!`}>Español</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLang("en")} className={`${lang === "en" ? "text-[rgba(245,220,160,1)]! bg-[rgba(245,220,160,0.06)]!" : "text-[rgba(245,220,160,0.7)]!"}  hover:text-[rgba(245,220,160,1)]! focus:bg-[rgba(245,220,160,0.06)]! focus:text-[rgba(245,220,160,1)]! cursor-pointer! text-sm! px-3! py-1.5! rounded!`}>English</DropdownMenuItem>
        </DropdownMenuContent>
    </DropdownMenu>
   
  )
}
