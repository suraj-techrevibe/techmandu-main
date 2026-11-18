import { SearchFacetValuesQuery, SearchQuery } from '~/generated/graphql';

export interface FacetWithValues {
  id: string;
  name: string;
  values: Array<{
    id: string;
    name: string;
    selected: boolean;
  }>;
}

export class FacetFilterTracker {
  private _facetsWithValues: FacetWithValues[] = [];

  get facetsWithValues() {
    return this._facetsWithValues;
  }

  /**
   * Facets worth rendering as a filter group. A facet with a single option
   * (e.g. Brand: "Apple" on the iPhone collection) can't narrow anything down,
   * so it is hidden — unless that option is currently selected, in which case
   * it stays visible so the user can still uncheck it.
   */
  get visibleFacets() {
    return this._facetsWithValues.filter(
      (facet) =>
        facet.values.length > 1 || facet.values.some((value) => value.selected),
    );
  }

  update(
    searchResult: SearchQuery['search'],
    resultWithoutFacetValueFilters: SearchFacetValuesQuery['search'],
    activeFacetValueIds: string[],
  ) {
    this._facetsWithValues = this.groupFacetValues(
      resultWithoutFacetValueFilters,
      resultWithoutFacetValueFilters.facetValues,
      activeFacetValueIds,
    );
  }

  selectedValues() {
    const selectedValues: {
      facetId: string;
      id: string;
      name: string;
      selected: boolean;
    }[] = [];
    this._facetsWithValues.forEach((facet) => {
      facet.values.forEach((value) => {
        if (value.selected) {
          selectedValues.push({ ...value, facetId: facet.id });
        }
      });
    });
    return selectedValues;
  }

  private groupFacetValues(
    withoutFilters: SearchFacetValuesQuery['search'],
    current: SearchFacetValuesQuery['search']['facetValues'] | null,
    activeFacetValueIds: string[],
  ): FacetWithValues[] {
    if (!current) {
      return [];
    }
    const facetMap = new Map<string, FacetWithValues>();
    for (const {
      facetValue: { id, name, facet },
      count,
    } of withoutFilters.facetValues) {
      if (count === withoutFilters.totalItems) {
        continue;
      }
      const facetFromMap = facetMap.get(facet.id);
      const selected = activeFacetValueIds.includes(id);
      if (facetFromMap) {
        facetFromMap.values.push({ id, name, selected });
      } else {
        facetMap.set(facet.id, {
          id: facet.id,
          name: facet.name,
          values: [{ id, name, selected }],
        });
      }
    }
    return Array.from(facetMap.values());
  }
}
