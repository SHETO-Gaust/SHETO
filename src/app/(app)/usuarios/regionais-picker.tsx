'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Check, ChevronsUpDown, X, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { escolaNoEscopoRegional } from '@/lib/tec-regional';

/** Texto de ajuda do campo Funcao, igual no Criar e no Gerenciar Permissoes. */
export const AJUDA_FUNCAO =
    'Administrador acessa tudo. Usuário acessa tudo, menos a Gestão (usuários, auditoria, unidades e chamados), na escola vinculada. Técnico Regional tem o acesso do Usuário em todas as escolas das regionais escolhidas.';

type RegionaisPickerProps = {
    /** Regionais existentes (de escolas.regional), ja sem repetidas. */
    regionais: string[];
    selecionadas: string[];
    onChange: (regionais: string[]) => void;
    /** Para dizer quantas escolas o tecnico vai alcancar. */
    contarEscolas: (regionais: string[]) => number;
};

/** Escolha das regionais de um Tecnico Regional (Criar e Gerenciar Permissoes). */
export function RegionaisPicker({ regionais, selecionadas, onChange, contarEscolas }: RegionaisPickerProps) {
    const [open, setOpen] = useState(false);

    const marcada = (r: string) => escolaNoEscopoRegional(selecionadas, r);
    const alternar = (r: string) =>
        onChange(marcada(r) ? selecionadas.filter(x => !escolaNoEscopoRegional([x], r)) : [...selecionadas, r]);

    const totalEscolas = contarEscolas(selecionadas);

    return (
        <div className="space-y-2">
            <Label>Regionais que administra</Label>
            <Popover modal open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="w-full justify-between font-normal"
                    >
                        <span className="truncate">
                            {selecionadas.length === 0
                                ? 'Selecionar regionais...'
                                : `${selecionadas.length} regional(is) selecionada(s)`}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                    <Command>
                        <CommandInput placeholder="Buscar regional..." />
                        <CommandList>
                            <CommandEmpty>Nenhuma regional encontrada.</CommandEmpty>
                            <CommandGroup>
                                {regionais.map(r => (
                                    <CommandItem key={r} value={r} onSelect={() => alternar(r)}>
                                        <Check className={cn('mr-2 h-4 w-4', marcada(r) ? 'opacity-100' : 'opacity-0')} />
                                        {r}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            {selecionadas.length > 0 && (
                <div className="flex flex-wrap gap-1.5 rounded-md border p-2">
                    {selecionadas.map(r => (
                        <Badge key={r} variant="secondary" className="gap-1 pr-1">
                            <MapPin className="h-3 w-3" />
                            <span className="max-w-[180px] truncate text-[11px]">{r}</span>
                            <button
                                type="button"
                                onClick={() => alternar(r)}
                                className="ml-0.5 rounded-full p-0.5 hover:bg-muted-foreground/20"
                                aria-label={`Remover ${r}`}
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}
            <p className="text-xs text-muted-foreground">
                {selecionadas.length === 0
                    ? 'Escolha ao menos uma. O técnico troca de escola pelo seletor do topo, só entre as escolas destas regionais.'
                    : `Acesso a ${totalEscolas} escola(s). O técnico troca de escola pelo seletor do topo.`}
            </p>
        </div>
    );
}
