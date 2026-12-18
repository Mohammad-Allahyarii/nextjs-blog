import { describe, expect, it, vi } from "vitest";

// The project has no DOM test environment, so the hooks are stubbed to check
// the typing path without a browser.
const mocks = vi.hoisted(() => ({
  setHasValue: vi.fn(),
  state: { hasValue: false },
  inputRef: {
    current: {
      value: "",
      focus: vi.fn(),
      form: { requestSubmit: vi.fn() },
    },
  },
}));

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();

  return {
    ...actual,
    useState: () => [mocks.state.hasValue, mocks.setHasValue],
    useRef: () => mocks.inputRef,
  };
});

import SearchBox from "@/src/components/ui/search-box";

describe("SearchBox typing", () => {
  it("shows the clear button after the user types", () => {
    mocks.state.hasValue = false;
    const empty = SearchBox({
      label: "جستجو",
      name: "q",
      defaultValue: "",
    });

    expect(empty.props.endAdornment).toBeUndefined();

    empty.props.onChange({ currentTarget: { value: "abc" } });
    expect(mocks.setHasValue).toHaveBeenCalledWith(true);

    mocks.state.hasValue = true;
    const typed = SearchBox({
      label: "جستجو",
      name: "q",
      defaultValue: "",
    });

    expect(typed.props.endAdornment).toBeTruthy();
  });
});
